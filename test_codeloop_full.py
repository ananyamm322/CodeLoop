import uuid
import time
import traceback
from pathlib import Path
from datetime import datetime

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


BASE_URL = "http://127.0.0.1:5500/"

NAME = "Selenium Test"
EMAIL = f"selenium_{uuid.uuid4().hex[:8]}@test.com"
PASSWORD = "Test123456"

SCREENSHOTS = Path("screenshots")
SCREENSHOTS.mkdir(exist_ok=True)

REPORT = Path("codeloop_test_report.txt")

driver = None
results = []


# -------------------------------
# BASIC FUNCTIONS
# -------------------------------

def page_text():
    return driver.execute_script(
        "return document.body.innerText;"
    )


def wait_text(value, timeout=25):
    WebDriverWait(driver, timeout).until(
        lambda d: value.lower() in page_text().lower()
    )


def click_navigation(label, timeout=20):
    """
    Click the actual navigation button.
    Re-find the button every time because the website
    replaces elements when changing pages.
    """

    def find_navigation(d):
        buttons = d.find_elements(
            By.CSS_SELECTOR,
            "nav button, #app nav button"
        )

        for button in buttons:
            try:
                if (
                    button.is_displayed()
                    and button.is_enabled()
                    and button.text.strip() == label
                ):
                    return button
            except Exception:
                continue

        return False

    button = WebDriverWait(driver, timeout).until(
        find_navigation
    )

    button.click()
    time.sleep(1)


def screenshot(filename):
    driver.save_screenshot(
        str(SCREENSHOTS / filename)
    )


def record(name, function):
    try:
        function()
        results.append((name, "PASS", ""))
        print("[PASS]", name)

    except Exception:
        error = traceback.format_exc()

        try:
            current_page = page_text()[:3000]
        except Exception:
            current_page = "Page text unavailable."

        details = (
            error
            + "\nPAGE TEXT:\n"
            + current_page
        )

        results.append((name, "FAIL", details))

        print("[FAIL]", name)
        print(current_page[:700])

        try:
            screenshot(
                "FAILED_" + name.replace(" ", "_") + ".png"
            )
        except Exception:
            pass


# -------------------------------
# SIGNUP TEST
# -------------------------------

def test_signup():

    driver.get(BASE_URL)

    WebDriverWait(driver, 25).until(
        lambda d: d.execute_script(
            "return document.readyState === 'complete';"
        )
    )

    driver.execute_script(
        "localStorage.removeItem('token');"
    )

    driver.refresh()

    wait_text("CodeLoop")

    WebDriverWait(driver, 20).until(
        lambda d: len(
            d.find_elements(By.CSS_SELECTOR, "#app input")
        ) >= 3
    )

    driver.execute_script("""
        const inputs = [...document.querySelectorAll('#app input')];
        const selects = [...document.querySelectorAll('#app select')];

        if (inputs.length < 3 || selects.length < 3) {
            throw new Error('Signup fields not found');
        }

        const values = [
            arguments[0],
            arguments[1],
            arguments[2]
        ];

        inputs.slice(0, 3).forEach((input, i) => {
            input.value = values[i];

            input.dispatchEvent(
                new Event('input', {bubbles: true})
            );

            input.dispatchEvent(
                new Event('change', {bubbles: true})
            );
        });

        selects[0].value = 'CSE';
        selects[1].value = '3';
        selects[2].value = 'Student';

        selects.forEach(select => {
            select.dispatchEvent(
                new Event('change', {bubbles: true})
            );
        });

        const buttons = [
            ...document.querySelectorAll('#app button')
        ];

        const submit = buttons.find(
            b => b.innerText.trim() === 'Create my account'
        );

        if (!submit) {
            throw new Error('Signup button not found');
        }

        submit.click();
    """, NAME, EMAIL, PASSWORD)

    wait_text("Log out", 35)
    wait_text(NAME, 15)

    screenshot("01_signup_dashboard.png")


# -------------------------------
# TUTORIAL TEST
# -------------------------------

def test_tutorials():

    click_navigation("Tutorials")

    wait_text("JavaScript tutorial")

    wait_text("JS Home")

    # Run JavaScript example
    driver.execute_script("""
        const button = [...document.querySelectorAll('#app button')]
            .find(b => b.innerText.trim() === 'Run code');

        if (!button) throw new Error('Run code button not found');

        button.click();
    """)

    wait_text("Welcome to JavaScript!", 20)

    screenshot("02_javascript.png")

    # Open C language tab
    driver.execute_script("""
        const buttons = [...document.querySelectorAll('#app button')];

        const button = buttons.find(
            b => b.innerText.trim() === 'C'
        );

        if (!button) throw new Error('C language tab not found');

        button.click();
    """)

    time.sleep(2)

    screenshot("03_c_tutorial.png")

    print("C tutorial page opened.")


# -------------------------------
# PROJECT TEST
# -------------------------------

def test_projects():

    click_navigation("Projects")

    time.sleep(2)

    print("Projects page:", page_text()[:1000])

    wait_text("Project Archive", 20)

    screenshot("04_projects.png")

    # Open upload form without submitting it
    driver.execute_script("""
        const buttons = [...document.querySelectorAll('#app button')];

        const button = buttons.find(
            b => b.innerText.includes('Upload a project')
        );

        if (!button) {
            throw new Error('Upload project button not found');
        }

        button.click();
    """)

    time.sleep(2)

    screenshot("04_project_upload.png")

    print("Project upload form opened.")


# -------------------------------
# DOUBT FORUM TEST
# -------------------------------

def test_doubt_forum():

    click_navigation("Doubt Forum")

    time.sleep(2)

    print("Doubt page:", page_text()[:1000])

    wait_text("Ask a doubt", 25)

    controls = driver.execute_script("""
        return {
            title: !!document.querySelector(
                '#app input[placeholder*="loop"]'
            ),

            details: !!document.querySelector(
                '#app textarea[placeholder*="Explain"]'
            ),

            checkbox: !!document.querySelector(
                '#app input[type="checkbox"]'
            )
        };
    """)

    print("Doubt form:", controls)

    if not all(controls.values()):
        raise Exception(
            "Some doubt form controls were not found"
        )

    screenshot("05_doubt_forum.png")


# -------------------------------
# HACKATHON TEST
# -------------------------------

def test_hackathons():

    click_navigation("Hackathon Alerts")

    time.sleep(2)

    wait_text("Hackathon alerts", 25)
    wait_text("Share a hackathon", 20)

    controls = driver.execute_script("""
        return {
            inputs: document.querySelectorAll('#app input').length,
            selects: document.querySelectorAll('#app select').length
        };
    """)

    print("Hackathon form:", controls)

    if controls["inputs"] == 0:
        raise Exception("Hackathon form inputs not found")

    screenshot("06_hackathons.png")


# -------------------------------
# REFERENCE BOOK TEST
# -------------------------------

def test_reference_books():

    click_navigation("Reference Books")

    time.sleep(2)

    wait_text("Reference books", 20)

    print("Reference books page opened.")

    screenshot("07_reference_books.png")


# -------------------------------
# LOGOUT TEST
# -------------------------------

def test_logout():

    click_navigation("Log out")

    wait_text("Sign in", 20)
    wait_text("Sign up", 20)

    screenshot("08_logout.png")


# -------------------------------
# LOGIN TEST
# -------------------------------

def test_login():

    # Click the Sign in tab.
    driver.execute_script("""
        const buttons = [...document.querySelectorAll('#app button')];

        const matches = buttons.filter(
            b => b.innerText.trim() === 'Sign in'
        );

        if (!matches.length) {
            throw new Error('Sign in tab not found');
        }

        matches[0].click();
    """)

    time.sleep(1)

    WebDriverWait(driver, 20).until(
        lambda d: len(
            d.find_elements(
                By.CSS_SELECTOR,
                '#app input[type="email"]'
            )
        ) > 0
    )

    # Fill login form and click the last Sign in button.
    driver.execute_script("""
        const email = document.querySelector(
            '#app input[type="email"]'
        );

        const password = document.querySelector(
            '#app input[type="password"]'
        );

        if (!email || !password) {
            throw new Error('Login fields not found');
        }

        email.value = arguments[0];
        password.value = arguments[1];

        [email, password].forEach(input => {
            input.dispatchEvent(
                new Event('input', {bubbles: true})
            );

            input.dispatchEvent(
                new Event('change', {bubbles: true})
            );
        });

        const buttons = [
            ...document.querySelectorAll('#app button')
        ].filter(
            b => b.innerText.trim() === 'Sign in'
        );

        if (!buttons.length) {
            throw new Error('Login submit button not found');
        }

        buttons[buttons.length - 1].click();
    """, EMAIL, PASSWORD)

    wait_text("Log out", 35)
    wait_text(NAME, 15)

    screenshot("09_login_dashboard.png")


# -------------------------------
# REPORT GENERATION
# -------------------------------

def save_report():

    passed = sum(
        1 for _, status, _ in results
        if status == "PASS"
    )

    failed = sum(
        1 for _, status, _ in results
        if status == "FAIL"
    )

    lines = [
        "CODELOOP SELENIUM TEST REPORT",
        "=" * 55,
        f"Date: {datetime.now()}",
        f"Website: {BASE_URL}",
        f"Test account: {EMAIL}",
        "",
        f"TOTAL: {len(results)}",
        f"PASSED: {passed}",
        f"FAILED: {failed}",
        "",
        "TEST DETAILS",
        "-" * 55
    ]

    for name, status, error in results:

        lines.append(f"{status}: {name}")

        if error:
            lines.append(error)

    lines.extend([
        "",
        "SCREENSHOTS",
        "-" * 55,
        str(SCREENSHOTS.resolve()),
        "",
        "Project, doubt and hackathon forms were not submitted."
    ])

    REPORT.write_text(
        "\n".join(lines),
        encoding="utf-8"
    )

    print("\n===================================")
    print("CODELOOP TEST SUMMARY")
    print("===================================")
    print("Total:", len(results))
    print("Passed:", passed)
    print("Failed:", failed)
    print("Report:", REPORT.resolve())
    print("===================================")


# -------------------------------
# MAIN PROGRAM
# -------------------------------

def main():

    global driver

    print("Starting CodeLoop Selenium tests...")

    options = webdriver.ChromeOptions()
    options.add_argument("--start-maximized")

    driver = webdriver.Chrome(options=options)

    try:

        record("Signup and dashboard", test_signup)

        if "Log out" in page_text():

            record("Tutorials JavaScript and C", test_tutorials)
            record("Projects archive and upload form", test_projects)
            record("Doubt forum", test_doubt_forum)
            record("Hackathon alerts", test_hackathons)
            record("Reference books", test_reference_books)
            record("Logout", test_logout)
            record("Login", test_login)

        else:
            print("Signup failed. Other tests skipped.")

    finally:

        save_report()

        if driver:
            driver.quit()

        print("Chrome closed.")


if __name__ == "__main__":
    main()