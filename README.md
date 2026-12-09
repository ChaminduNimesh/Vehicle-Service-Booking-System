# Vehicle Service Booking System (MERN)

DriveCare Auto Service - customers book and track vehicle services online; admins approve, complete and manage bookings.

```
vehicle-service-app/
├── backend/      Node + Express + MongoDB API   (folders ready, built in Step 3)
└── frontend/     React app                      (done - Step 2)
```

* **Frontend** - see [`frontend/README.md`](frontend/README.md). It runs today on built-in demo data, no backend needed.
* **Backend** - see [`backend/README.md`](backend/README.md) for the REST contract the frontend already speaks.

## Put it on GitHub from the browser

1. On github.com click **New repository**, name it `vehicle-service-app`, keep it empty (no README/.gitignore) and click **Create repository**.
2. Click **uploading an existing file** (or **Add file -> Upload files**).
3. Unzip this project on your computer, open the `vehicle-service-app` folder and **drag the `backend` and `frontend` folders (plus `README.md` and `.gitignore`) into the GitHub page**. GitHub keeps the folder structure.
4. GitHub's web uploader accepts about 100 files at a time. If it complains, upload in batches: first `backend` + the root files, then `frontend/public` + `frontend/*.json/js/html`, then `frontend/src/api`, `context`, `hooks`, `utils`, `styles`, `test`, then `frontend/src/components` and `pages`. Commit after each batch.
5. Write a commit message such as `Add frontend and backend folder structure` and click **Commit changes**.

Creating a single folder by hand also works: **Add file -> Create new file**, type `backend/controllers/.gitkeep` in the name box (typing `/` creates folders) and commit.

Never upload `node_modules` or `dist` (they are in `.gitignore`).

### Same thing with Git on the command line

```bash
cd vehicle-service-app
git init && git add . && git commit -m "Add frontend and backend structure"
git branch -M main
git remote add origin https://github.com/<your-user>/vehicle-service-app.git
git push -u origin main
```
