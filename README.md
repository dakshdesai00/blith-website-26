# Blithchron Website Development Guide

## 📁 Project Structure & Conventions

To ensure maintainability and consistency throughout the project, **follow these strict folder and file conventions**:

### 1. **Assets**

- All static assets (images, audio, etc.) must be stored in:

  ```
  public/assets/{pageName or componentName}/
  ```

  Example:

  ```
  public/assets/home/
  public/assets/navbar/
  ```

### 2. **Pages**

- Each page should reside in the `pages/` folder.
- Structure:

  ```
  pages/{pageName}/{pageName}.jsx
  pages/{pageName}/{pageName}Style.css
  ```

  Example:

  ```
  pages/about/about.jsx
  pages/about/aboutStyle.css
  ```

### 3. **Components**

- Each reusable component should reside in the `components/` folder.
- Structure:

  ```
  components/{componentName}/{componentName}.jsx
  components/{componentName}/{componentName}Style.css
  ```

  Example:

  ```
  components/navbar/navbar.jsx
  components/navbar/navbarStyle.css
  ```

---

## 🔥 Backend: Firebase (Firestore + Storage)

- We are using **Firestore** for real-time database and **Cloud Storage** for media files.
- All Firebase-related rules and configuration files must be placed inside:

  ```
  /
  ```

- Rules files:

  ```
  /firestore.rules
  /storage.rules
  ```

### Using Firebase Emulator

To develop and test without deploying to live Firebase:

1. Download and install Firebase CLI.
2. In the root of the project, initialize emulators:

   ```bash
   firebase init emulators
   ```

3. Choose Firestore and Storage emulators.
4. Start the emulator:

   ```bash
   firebase emulators:start
   ```

5. Update your Firebase config to connect to local emulator when in development mode.

---

## 🔄 State Management: Redux

We are using **Redux Toolkit** for centralized state management.

- All Redux logic must be stored inside:

  ```
  src/redux/
  ```

### Redux Folder Structure:

```
src/redux/
├── store.js
├── reducers/
│   └── index.js
└── slices/
    ├── userSlice.js
    └── eventSlice.js
```

---

## ✅ Best Practices

- Always follow the folder structure.
- Use semantic component names.
- Keep styles modular per component/page.
- Avoid placing logic in UI components — use hooks and Redux for handling state/side effects.
- Reuse components wherever possible.

---

## 📌 Summary Checklist

- [ ] Assets in `public/assets/{page/component}`
- [ ] Pages in `pages/pageName/pageName.jsx`
- [ ] Page styles in `pages/pageName/pageNameStyle.css`
- [ ] Components in `components/componentName/componentName.jsx`
- [ ] Component styles in `components/componentName/componentNameStyle.css`
- [ ] Firebase rules in `/`
- [ ] Redux files in `src/redux/`
- [ ] Firebase Emulator configured and used during development
