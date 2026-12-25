import time
import uuid
import csv
import traceback
from pathlib import Path
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.common.exceptions import StaleElementReferenceException, WebDriverException, NoSuchElementException, ElementClickInterceptedException

URL = 'http://127.0.0.1:5500/'
RUN_ID = uuid.uuid4().hex[:8]
NAME = 'Archive Test'
EMAIL = f'archive_{RUN_ID}@test.com'
PASSWORD = 'Test123456'
TITLE = f'Selenium Project {RUN_ID}'
TAG = f'python{RUN_ID}'
MAX_FILE_SIZE = 81920
PERFORMANCE_LIMIT = 5
OUT = Path(__file__).resolve().parent / 'evidence' / 'Project_Archive' / RUN_ID
OUT.mkdir(parents=True, exist_ok=True)
RESULTS = []

# Resolve elements inside the browser, without retaining obsolete DOM references.
DOM = '''
const xpath = arguments[0];
const nodes = document.evaluate(xpath, document, null,
    XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
const visible = e => e && e.isConnected && e.getClientRects().length &&
    getComputedStyle(e).visibility !== 'hidden';
const el = Array.from({length:nodes.snapshotLength}, (_,i)=>nodes.snapshotItem(i)).find(visible);
if (!el) return false;
const action = arguments[1], value = arguments[2];
if (action === 'exists') return true;
if (action === 'click') { if(el.disabled) return false; el.click(); return true; }
if (action === 'fill') {
    el.value = value;
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
    return true;
}
if (action === 'select') {
    const option = Array.from(el.options).find(o=>o.text.trim()===value || o.value===value);
    if (!option) return false;
    el.value=option.value;
    el.dispatchEvent(new Event('change',{bubbles:true}));
    return true;
}
return false;
'''

def transient(exc):
    return isinstance(exc, (StaleElementReferenceException, NoSuchElementException, ElementClickInterceptedException)) or 'Node with given id' in str(exc) or 'stale element' in str(exc).lower()

def until(wait, fn, message):
    def attempt(d):
        try:
            return fn(d)
        except WebDriverException as exc:
            if transient(exc): return False
            raise
    return wait.until(attempt, message=message)

def dom(wait, xpath, action='exists', value=''):
    return until(wait, lambda d: d.execute_script(DOM, xpath, action, value), f'{action}: {xpath}')

def exists(driver, xpath):
    return driver.execute_script(DOM, xpath, 'exists', '')

def button(wait, text, partial=False):
    condition = f"contains(normalize-space(.),'{text}')" if partial else f"normalize-space(.)='{text}'"
    dom(wait, f'//button[{condition}]', 'click')

def wait_text(wait, text):
    until(wait, lambda d: text.lower() in d.execute_script('return document.body.innerText').lower(), f'Expected text: {text}')

def label_path(label, tag='input'):
    return f"//label[starts-with(normalize-space(.),'{label}')]/{tag}"

def fill(wait, label, value, tag='input'):
    dom(wait, label_path(label, tag), 'fill', value)

def select(wait, label, value):
    dom(wait, label_path(label, 'select'), 'select', value)

def start(driver, wait):
    driver.get(URL)
    button(wait, 'Sign up')
    dom(wait, "//*[@id='app']//input[not(@type) or @type='text']", 'fill', NAME)
    for i, value in enumerate(['CSE','3','Student'], 1):
        dom(wait, f"(//*[@id='app']//select)[{i}]", 'select', value)
    dom(wait, "//*[@id='app']//input[@type='email']", 'fill', EMAIL)
    dom(wait, "//*[@id='app']//input[@type='password']", 'fill', PASSWORD)
    button(wait, 'Create my account')
    wait_text(wait, 'Log out')
    wait_text(wait, NAME)

ARCHIVE = "//h2[normalize-space(.)='Project Archive']"
STEP1 = "//h3[contains(.,'Step 1:')]"
SEARCH = "//*[@id='app']//input[@type='search']"

def open_archive(driver, wait, reset=False):
    if reset and exists(driver, ARCHIVE):
        button(wait, 'Tutorials')
        until(wait, lambda d: not exists(d, ARCHIVE), 'Leave archive')
    if not exists(driver, ARCHIVE):
        button(wait, 'Projects')
    dom(wait, ARCHIVE)

def open_form(driver, wait):
    open_archive(driver, wait, reset=True)
    button(wait, 'Upload a project', partial=True)
    dom(wait, STEP1)

def details(driver, wait):
    open_form(driver, wait)
    fill(wait, 'Your full name', NAME)
    select(wait, 'Department name', 'CSE')
    select(wait, 'Semester', '3')
    fill(wait, 'Division / section', 'C')
    fill(wait, 'Subject / course for this project', 'Software Engineering')
    select(wait, 'Project type', 'Mini project')
    fill(wait, 'Faculty guide / mentor', 'Test Faculty')
    fill(wait, 'Team members', 'Selenium Test Team')
    button(wait, 'Continue to project details', partial=True)
    dom(wait, label_path('Project title'))

def project_form(driver, wait, title, description, tags='', link='', path=None):
    details(driver, wait)
    fill(wait, 'Project title', title)
    fill(wait, 'Short description', description, 'textarea')
    fill(wait, 'Tags (comma separated)', tags)
    fill(wait, 'Link, e.g.', link)
    if path:
        def attach(d):
            e = d.find_element(By.XPATH, label_path('Code file'))
            e.send_keys(str(path.resolve()))
            return True
        until(wait, attach, 'Attach code file')
    button(wait, 'Upload to archive')

def card_path(title):
    return f"//h3[normalize-space(.)='{title}']/ancestor::div[contains(concat(' ',normalize-space(@class),' '),' cd ')][1]"

def wait_project(wait, title):
    dom(wait, card_path(title))

def search(wait, query):
    dom(wait, SEARCH, 'fill', query)

def delete(driver, wait, title):
    search(wait, title)
    wait_project(wait, title)
    dom(wait, card_path(title)+"//button[normalize-space(.)='Delete']", 'click')
    until(wait, lambda d: not exists(d, card_path(title)), 'Project deletion')
    search(wait, '')

def tc01(d,w):
    open_archive(d,w)

def tc02(d,w):
    open_form(d,w)
    for label in ['Your full name','Division / section','Subject / course for this project','Faculty guide / mentor','Team members']:
        dom(w,label_path(label))
    for label in ['Department name','Semester','Project type']:
        dom(w,label_path(label,'select'))

def tc03(d,w):
    open_form(d,w)
    fill(w,'Your full name','')
    fill(w,'Division / section','')
    button(w,'Continue to project details',True)
    wait_text(w,'Please fill in your name, division, subject and faculty guide.')
    assert not exists(d,label_path('Project title'))

def tc04(d,w):
    details(d,w)

def tc05(d,w):
    project_form(d,w,'','Sample description',TAG)
    wait_text(w,'Title and description are required.')

def tc06(d,w):
    project_form(d,w,TITLE,'',TAG)
    wait_text(w,'Title and description are required.')

def tc07(d,w):
    project_form(d,w,TITLE,'Invalid URL test',TAG,'http://example.com')
    wait_text(w,'The link must start with https://')

def tc08(d,w):
    path=OUT/'sample.py'
    path.write_text('print("Hello CodeLoop")',encoding='utf-8')
    project_form(d,w,TITLE,'Selenium functional testing project',TAG,'https://example.com',path)
    wait_project(w,TITLE)

def tc09(d,w):
    open_archive(d,w)
    search(w,TITLE)
    wait_project(w,TITLE)

def tc10(d,w):
    open_archive(d,w)
    search(w,TAG)
    wait_project(w,TITLE)

def tc11(d,w):
    open_archive(d,w)
    search(w,'NonexistentProject'+RUN_ID)
    wait_text(w,'No projects yet.')
    search(w,'')

def tc12(d,w):
    open_archive(d,w)
    search(w,TITLE)
    wait_project(w,TITLE)
    dom(w,card_path(TITLE)+"//button[contains(.,'View sample.py')]",'click')
    wait_text(w,'print("Hello CodeLoop")')

def boundary(d,w,size):
    title=f'BVA {size} {RUN_ID}'
    path=OUT/f'boundary_{size}.txt'
    path.write_bytes(b'A'*size)
    project_form(d,w,title,'Boundary value analysis','BVA','',path)
    if size <= MAX_FILE_SIZE:
        wait_project(w,title)
        d.save_screenshot(str(OUT/f'BVA_{size}_accepted.png'))
        delete(d,w,title)
    else:
        wait_text(w,'The file is larger than 80 KB.')
        assert not exists(d,card_path(title))

def tc16(d,w):
    open_archive(d,w)
    search(w,'NonexistentProject'+RUN_ID)
    wait_text(w,'No projects yet.')
    start=time.perf_counter()
    search(w,TITLE)
    wait_project(w,TITLE)
    elapsed=time.perf_counter()-start
    print(f'Search response: {elapsed:.3f}s')
    assert elapsed <= PERFORMANCE_LIMIT, f'Search took {elapsed:.3f}s'

def tc17(d,w):
    button(w,'Tutorials')
    until(w,lambda x:not exists(x,ARCHIVE),'Leave archive')
    start=time.perf_counter()
    open_archive(d,w)
    wait_project(w,TITLE)
    elapsed=time.perf_counter()-start
    print(f'Archive loading: {elapsed:.3f}s')
    assert elapsed <= PERFORMANCE_LIMIT, f'Loading took {elapsed:.3f}s'

def tc18(d,w):
    open_archive(d,w)
    delete(d,w,TITLE)
    open_archive(d,w,reset=True)
    search(w,TITLE)
    wait_text(w,'No projects yet.')

TESTS=[('TC01','Archive Navigation',tc01),('TC02','Upload Form UI',tc02),('TC03','Mandatory Field Validation',tc03),('TC04','Valid Student Details',tc04),('TC05','Empty Project Title',tc05),('TC06','Empty Description',tc06),('TC07','Invalid Link',tc07),('TC08','Valid Project Upload',tc08),('TC09','Search by Title',tc09),('TC10','Search by Tag',tc10),('TC11','Invalid Search',tc11),('TC12','View Uploaded Code',tc12),('TC13','BVA - 81919 Bytes',lambda d,w:boundary(d,w,81919)),('TC14','BVA - 81920 Bytes',lambda d,w:boundary(d,w,81920)),('TC15','BVA - 81921 Bytes',lambda d,w:boundary(d,w,81921)),('TC16','Search Performance',tc16),('TC17','Loading Performance',tc17),('TC18','Delete Project',tc18)]

def record(d,w,tid,name,fn):
    start=time.perf_counter()
    status='PASS'; error=''
    try:
        fn(d,w)
    except Exception as exc:
        status='FAIL'; error=traceback.format_exc()
        print(str(exc))
    elapsed=round(time.perf_counter()-start,3)
    RESULTS.append([tid,name,status,elapsed,error])
    print(f'[{status}] {tid}: {name} ({elapsed}s)')
    try:
        d.save_screenshot(str(OUT/f'{tid}_{status}.png'))
        if status=='FAIL':
            (OUT/f'{tid}_page.html').write_text(d.page_source,encoding='utf-8')
    except WebDriverException: pass
    return status=='PASS'

def report():
    with (OUT/'Archive_Test_Results.csv').open('w',newline='',encoding='utf-8-sig') as f:
        writer=csv.writer(f); writer.writerow(['Test ID','Test Case','Status','Seconds','Error']); writer.writerows(RESULTS)
    lines=['='*65,'CODELOOP PROJECT ARCHIVE TEST SUMMARY','='*65,f'Date: {datetime.now()}',f'Total Tests : {len(RESULTS)}']
    for status,label in [('PASS','Passed'),('FAIL','Failed'),('SKIP','Skipped')]:
        lines.append(f'{label:12}: {sum(r[2]==status for r in RESULTS)}')
    print('\n'+'\n'.join(lines)); print('Evidence:',OUT)
    lines.append('\nTEST DETAILS')
    for tid,name,status,elapsed,error in RESULTS:
        lines.append(f'{tid} | {name} | {status} | {elapsed}s\n{error}')
    (OUT/'Archive_Test_Report.txt').write_text('\n'.join(lines),encoding='utf-8')

def main():
    options=webdriver.ChromeOptions()
    options.add_argument('--start-maximized')
    d=None
    try:
        d=webdriver.Chrome(options=options)
        w=WebDriverWait(d,30,poll_frequency=.2)
        setup=record(d,w,'SETUP','Registration and Dashboard',start)
        uploaded=False
        for tid,name,fn in TESTS:
            if not setup or (tid in {'TC09','TC10','TC12','TC16','TC17','TC18'} and not uploaded):
                reason='Registration failed' if not setup else 'Sample upload failed'
                RESULTS.append([tid,name,'SKIP',0,reason]); print(f'[SKIP] {tid}: {reason}'); continue
            ok=record(d,w,tid,name,fn)
            if tid=='TC08': uploaded=ok
    finally:
        report()
        if d: d.quit()

if __name__=='__main__':
    main()
