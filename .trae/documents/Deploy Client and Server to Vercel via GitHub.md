# Deployment Plan to Vercel (Monorepo)

To deploy this application with a separate `client` and `server` folder, we will create two separate projects on Vercel linked to the same GitHub repository.

## Step 1: Push to GitHub
1. Create a new repository on GitHub.
2. Initialize git in your root folder (if not already done):
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

## Step 2: Deploy the Backend (Server)
1. Go to [Vercel Dashboard](https://vercel.com/dashboard) and click **Add New > Project**.
2. Import your GitHub repository.
3. In the configuration:
   - **Project Name**: `umkm-api`
   - **Root Directory**: Select `server`.
   - **Framework Preset**: Other (it will auto-detect Node.js).
4. **Environment Variables**: Add the following:
   - `MONGO_URI`: Your MongoDB Atlas connection string.
   - `JWT_SECRET`: A long random string for authentication.
   - `NODE_ENV`: `production`
5. Click **Deploy**.
6. **Save the URL** of the deployed backend (e.g., `https://umkm-api.vercel.app`).

## Step 3: Deploy the Frontend (Client)
1. Go back to Vercel Dashboard and click **Add New > Project**.
2. Import the **same repository** again.
3. In the configuration:
   - **Project Name**: `umkm-app`
   - **Root Directory**: Select `client`.
   - **Framework Preset**: `Create React App`.
4. **Environment Variables**: Add the following:
   - `REACT_APP_API_URL`: `https://umkm-api.vercel.app/api` (Replace with your actual backend URL from Step 2).
5. Click **Deploy**.

## Step 4: Finalize CORS Configuration
1. Once the frontend is deployed, copy its URL.
2. Go to your **Backend Project** settings on Vercel.
3. Update the `CLIENT_URL` environment variable with your frontend URL to allow cross-origin requests.
4. Redeploy the backend to apply the changes.

## Verification
- Visit your frontend URL.
- Try to register or login to ensure it communicates correctly with the backend.
- Check the Vercel logs for any runtime errors.

Does this plan look correct to you? If so, I can help you verify your local environment variables before you push.