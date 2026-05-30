# 📦 Simple Project Sharing Guide (phpMyAdmin Edition)

Follow these short steps to export and import the project with the database.

---

## 📤 SENDER: How to Export (For You)

### 1. Export Database (via phpMyAdmin)
1. Open your browser and go to `http://localhost/phpmyadmin/`.
2. Click on the **`voulnet_db`** database in the left sidebar.
3. Click the **Export** tab at the top.
4. Click **Export** (or **Go**).
5. Move the downloaded `.sql` file into the root folder of this project and rename it to **`voulnet_db.sql`**.

### 2. Zip the Project Folder
1. Create a ZIP archive of your project folder.
2. **Crucial**: Make sure you **EXCLUDE** the following large folders to keep the size small:
   * `node_modules` (Dependencies)
   * `.next` (Build cache)
   * `.env` (Your private credentials)
3. **INCLUDE**: Make sure the **`voulnet_db.sql`** and **`.env.example`** are inside the zip.
4. Send the ZIP file to the other developer.

---

## 📥 RECEIVER: How to Import (For the Other Developer)

### 1. Extract the Project
Unzip the received ZIP archive into any folder on your computer.

### 2. Import Database (via phpMyAdmin)
1. Open your browser and go to `http://localhost/phpmyadmin/`.
2. Click **New** in the left sidebar (or click the **Databases** tab).
3. Under **Create database**, enter the name **`voulnet_db`** and click **Create**.
4. Select your new **`voulnet_db`** database from the left sidebar.
5. Click the **Import** tab at the top menu.
6. Click **Choose File**, select the **`voulnet_db.sql`** file from the extracted project root, and click **Import** (or **Go**).

### 3. Setup and Run
Open your terminal in the extracted project folder and run:

1. **Configure environment:**
   Duplicate `.env.example` and rename it to `.env`. (If using XAMPP/Laragon with default settings, you do not need to change the connection string).
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Generate database bindings:**
   ```bash
   npx prisma generate
   ```
4. **Start the application:**
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) to see the webapp running with all the database records!
