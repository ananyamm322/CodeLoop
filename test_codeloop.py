
import os
import uuid
from pathlib import Path

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.common.exceptions import TimeoutException, WebDriverException


# ---------------- CONFIGURATION ----------------

WEBSITE_URL = "http://127.0.0.1:5500/"

TEST_NAME = "Selenium Test"
TEST_EMAIL = f"selenium_{uuid.uuid4().hex[:8]}@test.com"
TEST_PASSWORD = "Test123456"

SCREENSHOT_DIR = Path("screenshots")
SCREENSHOT_DIR.mkdir(exist_ok=True)


# ---------------- START BROWSER ----------------

driver = None

try:
    print("Starting Chrome...")

    options = webdriver.ChromeOptions()
    options.add_argument("--start-maximized")

    driver = webdriver.Chrome(options=options)
    wait = WebDriverWait(driver, 25)

    print("Opening CodeLoop...")
    driver.get(WEBSITE_URL)

    wait.until(
        lambda d: d.execute_script(
            "return document.readyState"
        ) == "complete"
    )

    # Clear any previous login
    driver.execute_script(
        "localStorage.removeItem('token');"
    )
    driver.refresh()

    # Wait for signup form
    wait.until(
        lambda d: len(
            d.find_elements(By.CSS_SELECTOR, "#app input")
        ) == 3
    )

    wait.until(
        lambda d: len(
            d.find_elements(By.CSS_SELECTOR, "#app select")
        ) == 3
    )

    print("Signup page loaded.")

    # ---------------- FILL AND SUBMIT FORM ----------------

    result = driver.execute_script("""
        const inputs = [...document.querySelectorAll("#app input")];
        const selects = [...document.querySelectorAll("#app select")];

        if (inputs.length !== 3) {
            throw new Error(
                "Expected 3 inputs, found " + inputs.length
            );
        }

        if (selects.length !== 3) {
            throw new Error(
                "Expected 3 dropdowns, found " + selects.length
            );
        }

        function setInput(element, value) {
            element.value = value;

            element.dispatchEvent(
                new Event("input", { bubbles: true })
            );

            element.dispatchEvent(
                new Event("change", { bubbles: true })
            );
        }

        // Full name, email, password
        setInput(inputs[0], arguments[0]);
        setInput(inputs[1], arguments[1]);
        setInput(inputs[2], arguments[2]);

        // Department, semester, role
        selects[0].value = "CSE";
        selects[1].value = "3";
        selects[2].value = "Student";

        selects.forEach(select => {
            select.dispatchEvent(
                new Event("change", { bubbles: true })
            );
        });

        const button = [
            ...document.querySelectorAll("#app button")
        ].find(
            b => b.textContent.trim() === "Create my account"
        );

        if (!button) {
            throw new Error("Signup button not found");
        }

        button.click();

        return {
            name: arguments[0],
            email: arguments[1],
            department: selects[0].value,
            semester: selects[1].value,
            role: selects[2].value,
            submitted: true
        };
    """, TEST_NAME, TEST_EMAIL, TEST_PASSWORD)

    print("Form details:", result)
    print("Signup submitted.")

    driver.save_screenshot(
        str(SCREENSHOT_DIR / "01_signup_submitted.png")
    )

    # ---------------- VERIFY SIGNUP ----------------

    print("Verifying dashboard...")

    # Check page text using JavaScript.
    # This avoids stale Selenium element references.
    wait.until(
        lambda d: d.execute_script("""
            return document.body.innerText.includes("Log out");
        """)
    )

    # Confirm the new user's name appears
    dashboard_text = driver.execute_script(
        "return document.body.innerText;"
    )

    if TEST_NAME not in dashboard_text:
        raise Exception(
            "Dashboard opened, but the test user's name was not found."
        )

    driver.save_screenshot(
        str(SCREENSHOT_DIR / "02_dashboard.png")
    )

    print("\n===================================")
    print("       SIGNUP TEST PASSED")
    print("===================================")
    print("Name:", TEST_NAME)
    print("Email:", TEST_EMAIL)
    print("Department: CSE")
    print("Semester: 3")
    print("Role: Student")
    print("Dashboard opened successfully.")
    print("Screenshots saved in:", SCREENSHOT_DIR.resolve())


except TimeoutException:
    print("\nTEST FAILED: Timed out waiting for the page.")

    if driver:
        print("\nCurrent page:")
        print(driver.execute_script(
            "return document.body.innerText;"
        ))

        driver.save_screenshot(
            str(SCREENSHOT_DIR / "error.png")
        )

except (Exception, WebDriverException) as error:
    print("\nTEST FAILED!")
    print("Error:", repr(error))

    if driver:
        try:
            print("\nCurrent page:")
            print(driver.execute_script(
                "return document.body.innerText;"
            ))

            driver.save_screenshot(
                str(SCREENSHOT_DIR / "error.png")
            )
        except Exception:
            pass

finally:
    if driver:
        driver.quit()

    print("\nBrowser closed.")
