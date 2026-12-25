
import os
import time
import traceback
from datetime import datetime

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import ElementClickInterceptedException

URL = "http://127.0.0.1:5500/"

OUT = os.path.join(os.path.dirname(__file__), "evidence")
os.makedirs(OUT, exist_ok=True)


def safe_click(driver, wait, locator):
    element = wait.until(EC.presence_of_element_located(locator))

    driver.execute_script(
        "arguments[0].scrollIntoView({block:'center'});", element
    )

    time.sleep(1)

    try:
        wait.until(EC.element_to_be_clickable(locator)).click()
    except ElementClickInterceptedException:
        element = driver.find_element(*locator)
        driver.execute_script("arguments[0].click();", element)


def start(member):
    options = webdriver.ChromeOptions()
    options.add_argument("--start-maximized")

    driver = webdriver.Chrome(options=options)
    wait = WebDriverWait(driver, 30)

    try:
        driver.get(URL)

        stamp = datetime.now().strftime("%Y%m%d%H%M%S%f")
        email = (
            member.lower().replace(" ", "_")
            + "_" + stamp + "@test.com"
        )

        wait.until(
            EC.presence_of_element_located((By.TAG_NAME, "input"))
        )

        fields = driver.find_elements(By.TAG_NAME, "input")
        selects = driver.find_elements(By.TAG_NAME, "select")

        fields[0].send_keys(member + " Tester")

        Select(selects[0]).select_by_visible_text("CSE")
        Select(selects[1]).select_by_visible_text("3")
        Select(selects[2]).select_by_visible_text("Student")

        fields[-2].send_keys(email)
        fields[-1].send_keys("Test@123")

        safe_click(
            driver, wait,
            (By.XPATH, "//button[normalize-space()='Create my account']")
        )

        wait.until(
            EC.visibility_of_element_located(
                (By.XPATH, "//button[normalize-space()='Log out']")
            )
        )

        print("Test account created successfully.")

        return driver, wait

    except Exception:
        driver.quit()
        raise


def finish(driver, member, checks, error=None):
    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    status = "PASS" if error is None else "FAIL"

    screenshot = os.path.join(
        OUT, f"{member}_{status}_{stamp}.png"
    )

    report = os.path.join(
        OUT, f"{member}_{status}_{stamp}.txt"
    )

    try:
        driver.save_screenshot(screenshot)
    except Exception:
        pass

    with open(report, "w", encoding="utf-8") as file:
        file.write(f"CodeLoop - {member} Selenium Test\n")
        file.write(f"Date: {datetime.now()}\n")
        file.write(f"RESULT: {status}\n\n")

        for item in checks:
            file.write(f"PASS: {item}\n")

        if error:
            file.write("\nFAIL DETAILS:\n")
            file.write(str(error))

    print("\n" + "=" * 45)
    print(f"{member.upper()} TEST: {status}")
    print("=" * 45)

    for item in checks:
        print("PASS:", item)

    if error:
        print("FAIL DETAILS:")
        print(error)

    print("\nScreenshot:", screenshot)
    print("Report:", report)
    print("=" * 45)

    driver.quit()


member = "Doubt_Forum"
checks = []
driver = None

try:
    print("Starting CodeLoop Doubt Forum test...")

    driver, wait = start(member)

    # Step 1: Open Doubt Forum
    safe_click(
        driver, wait,
        (By.XPATH, "//button[normalize-space()='Doubt Forum']")
    )

    wait.until(
        lambda d: "Ask a doubt" in
        d.find_element(By.TAG_NAME, "body").text
    )

    checks.append("Doubt Forum page opened")

    # Step 2: Find title and details
    title = wait.until(
        EC.visibility_of_element_located(
            (By.XPATH,
             "//input[@placeholder='e.g. Why does my loop never stop?']")
        )
    )

    details = wait.until(
        EC.visibility_of_element_located(
            (By.XPATH,
             "//textarea[@placeholder='Explain your doubt and what you already tried']")
        )
    )

    # Step 3: Find topic dropdown using its actual options
    topic = wait.until(
        EC.visibility_of_element_located(
            (By.XPATH,
             "//select[option[normalize-space()='JavaScript'] "
             "and option[normalize-space()='C'] "
             "and option[normalize-space()='DSA']]")
        )
    )

    # Step 4: Find guidance checkbox
    guidance = wait.until(
        EC.visibility_of_element_located(
            (By.XPATH, "//input[@type='checkbox']")
        )
    )

    checks.append(
        "Doubt title, topic, details and guidance controls are visible"
    )

    # Step 5: Enter test information without submitting
    title.send_keys("Selenium test question - not submitted")

    Select(topic).select_by_visible_text("C")

    details.send_keys(
        "This is a test entry. It will not be submitted."
    )

    if not guidance.is_selected():
        safe_click(
            driver, wait,
            (By.XPATH, "//input[@type='checkbox']")
        )

    checks.append(
        "Doubt form controls accept input and selection"
    )

    # Step 6: Test Needs guidance filter
    safe_click(
        driver, wait,
        (By.XPATH, "//button[normalize-space()='Needs guidance']")
    )

    wait.until(
        EC.presence_of_element_located(
            (By.XPATH, "//button[normalize-space()='Needs guidance']")
        )
    )

    checks.append("Needs guidance filter is clickable")

    # Step 7: Test All doubts filter
    safe_click(
        driver, wait,
        (By.XPATH, "//button[normalize-space()='All doubts']")
    )

    checks.append("All doubts filter is clickable")

    finish(driver, member, checks)

except Exception:
    error = traceback.format_exc()

    if driver:
        finish(driver, member, checks, error)
    else:
        print("\nTEST FAILED!")
        print(error)
