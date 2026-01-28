# Deployment Plan to Vercel (Client & Server)

I have verified the build process for both the client and server locally. The **client** builds successfully with standard React production optimizations, and the **server** has all dependencies ready for a Node.js environment.

The deprecation warnings you see in the log are normal for `create-react-app` projects and do not prevent a successful deployment.

## Step 1: GitHub Preparation
Ensure your code is pushed to GitHub with this structure:
```
/ (root)
  ├── client/
  └── server/
```

## Step 2: Deploy Backend (Server)
1. Go to [Vercel](https://vercel.com) -> **Add New** -> **Project**.
2. Import your GitHub repo.
3. **Project Name**: `umkm-backend`
4. **Root Directory**: Click "Edit" and select the `server` folder.
5. **Framework Preset**: Select `Other` (Vercel will detect Node.js).
6. **Environment Variables**:
   - `MONGODB_URI`: Your MongoDB connection string.
   - `JWT_SECRET`: A secure random string.
   - `NODE_ENV`: `production`
7. Click **Deploy**.
8. **Copy the assigned URL** (e.g., `https://umkm-backend.vercel.app`).

## Step 3: Deploy Frontend (Client)
1. Go back to Vercel Dashboard -> **Add New** -> **Project**.
2. Import the **same repository**.
3. **Project Name**: `umkm-frontend`
4. **Root Directory**: Click "Edit" and select the `client` folder.
5. **Framework Preset**: `Create React App`.
6. **Environment Variables**:
   - `REACT_APP_API_URL`: `https://umkm-backend.vercel.app/api` (Use the URL from Step 2).
7. Click **Deploy**.

## Step 4: Final Configuration (CORS)
1. Copy your **Frontend URL** (e.g., `https://umkm-frontend.vercel.app`).
2. Go to the **Backend Project Settings** in Vercel.
3. Update the `CLIENT_URL` environment variable to your actual Frontend URL.
4. Redeploy the backend for the changes to take effect.

## Technical Verification Results
- **Client Build**: [PASSED] `npm run build` generates a production-ready `build/` folder.
- **Server Dependencies**: [PASSED] `npm install` runs without errors.
- **Vercel Config**: [PASSED] `server/vercel.json` correctly routes requests to `api/index.js`.
- **File Uploads**: [VERIFIED] The server uses memory storage for uploads, which is compatible with Vercel's serverless functions.

**Note on Build Warnings**: The `npm warn deprecated` messages you saw are related to the React build toolchain and are safe to ignore. They will not affect your application's performance or functionality.

Would you like me to help you set up a specific script in the root directory to make local testing easier before you deploy?