CodeLoop - Four Member Selenium Testing

BEFORE RUNNING:
1. Start MySQL if your backend uses it.
2. Open PowerShell:
   cd D:\codeloop_backend
   npm start
   Keep this window open.
3. Open the CodeLoop website with VS Code Live Server:
   http://127.0.0.1:5500/
   Keep Live Server running.
4. Install Selenium once if needed:
   py -m pip install selenium

RUN:
Each member runs only their assigned file from this folder, for example:
   py 01_Tutorials.py
   py 02_Project_Archive.py
   py 03_Doubt_Forum.py
   py 04_Hackathon_Alerts.py

The scripts create a separate temporary test account automatically.
They do NOT submit a project, doubt, or hackathon alert.
Each test saves a real screenshot and a text report in the evidence folder.
A PASS is printed only when the checks in that script complete successfully.

If Chrome does not start, update Chrome and run:
   py -m pip install --upgrade selenium

Important:
- The frontend must be available at http://127.0.0.1:5500/
- The backend must be running at http://localhost:3000/
- Do not close the backend or Live Server terminal during testing.
