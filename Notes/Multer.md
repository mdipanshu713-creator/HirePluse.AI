# Multer — Complete Notes

## 1. What problem does Multer solve?

Browsers send file uploads as `Content-Type: multipart/form-data`.
The body is a **stream of parts** separated by a boundary:

```
------WebKitFormBoundaryabc123
Content-Disposition: form-data; name="title"

My Resume
------WebKitFormBoundaryabc123
Content-Disposition: form-data; name="file"; filename="cv.pdf"
Content-Type: application/pdf

%PDF-1.4 ...binary bytes...
------WebKitFormBoundaryabc123--
```

- Express **cannot** parse this by default.
- `express.json()` and `express.urlencoded()` ignore it.
- `req.body` is empty and file bytes stay as an unread stream.

**Multer is middleware that parses `multipart/form-data`:**
- Reads the boundary
- Splits the stream into parts
- Text parts → `req.body`
- File parts → `req.file` / `req.files`
- Optionally writes files to disk (`diskStorage`) or keeps in RAM (`memoryStorage`)

---

## 2. Two storage engines (most important concept)

| Engine | What it does | You get in `req.file` |
|---|---|---|
| `multer.memoryStorage()` | Keeps bytes in RAM as a `Buffer` | `buffer`, `size`, `mimetype`, ... |
| `multer.diskStorage({...})` | Streams file to disk | `path`, `filename`, `size`, ... |

**Choose based on what you'll do with the file:**
- Upload to S3 / Cloudinary / parse in memory → **memoryStorage**
- Store on your own server filesystem → **diskStorage**

---

## 3. `diskStorage` — the two callbacks

```js
const storage = multer.diskStorage({
  destination: (req, file, cb) => { ... },  // WHERE to save
  filename:    (req, file, cb) => { ... },  // WHAT to name it
});
```

Both are callbacks. Multer calls them per file. You must call `cb(error, value)`:

- `cb(null, "public")`       → no error, save in `public/`
- `cb(null, "abc.pdf")`      → no error, name it `abc.pdf`
- `cb(new Error("nope"))`    → abort with error

### The `file` object
```js
{
  fieldname: "file",              // form field name
  originalname: "My CV.pdf",      // filename from client (UNTRUSTED)
  encoding: "7bit",
  mimetype: "application/pdf",    // declared MIME type (UNTRUSTED)
  size: 123456,                   // known after upload finishes
  destination: "public",          // diskStorage only
  filename: "uuid.pdf",           // diskStorage only
  path: "public/uuid.pdf",        // diskStorage only
  buffer: <Buffer ...>            // memoryStorage only
}
```

### Why `req` is passed to both functions
Because destination/name can depend on the request:
```js
destination: (req, file, cb) => {
  cb(null, `uploads/${req.user.id}`); // folder per user
}
```
For static destinations, pass a plain string: `destination: "public"`.

### ⚠️ Common bug — parameter name mismatch
```js
filename: function (req, file, callback) {   // param named `callback`
  const filename = Date.now() + "-" + file.originalname;
  cb(null, filename);                         // ❌ ReferenceError: cb not defined
}
```
JavaScript binds the 3rd argument to whatever name you wrote.
You named it `callback` but called `cb`. Use the same name everywhere.

---

## 4. Two stages: factory vs middleware

### Stage 1 — `multer({...})` returns an **instance** (not middleware)
```js
const upload = multer({
  storage,
  limits:     { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => { ... },
});
```

### Stage 2 — instance exposes methods that **are** middleware
```js
upload.single("file")      // one file, field "file"       → req.file
upload.array("files", 5)   // up to 5 files, same field     → req.files (array)
upload.fields([            // mixed fields
  { name: "avatar", maxCount: 1 },
  { name: "cv",     maxCount: 1 },
])                         // → req.files.avatar, req.files.cv
upload.none()              // only text fields, no files
```

### Plug into a route
```js
app.post("/upload", upload.single("file"), (req, res) => {
  console.log(req.body);   // text fields
  console.log(req.file);   // file info
  res.json({ ok: true });
});
```

---

## 5. `fileFilter` — the gatekeeper

```js
fileFilter: (req, file, cb) => {
  if (file.mimetype === "application/pdf") return cb(null, true); // accept
  cb(new Error("Only PDF allowed"));                              // reject
}
```

- `cb(null, true)`      → keep the file
- `cb(null, false)`     → silently skip (no error, `req.file` becomes `undefined`)
- `cb(new Error(...))`  → abort with error → hits error middleware

Called **before** the file is written. Good for MIME/type checks.

---

## 6. `limits` — what you can cap

```js
limits: {
  fileSize:  5 * 1024 * 1024,  // bytes per file
  files:     5,                // max number of file parts
  fields:    10,               // max non-file fields
  fieldSize: 1 * 1024 * 1024,  // bytes per text field
}
```

Exceeding these throws a `MulterError` with a `code` like `LIMIT_FILE_SIZE`.

### Error middleware
```js
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.code });
  }
  next(err);
});
```

---

## 7. Full request lifecycle

```
Browser POST multipart/form-data
        │
        ▼
upload.single("file")  ── runs as middleware ──┐
        │                                       │
        ├─ reads stream part by part            │
        ├─ text part  → req.body                │
        ├─ file part  → fileFilter(file)        │
        │                 │                     │
        │            accept? ──no──► error ─────┘
        │                 │yes
        │                 ▼
        ├─ storage.destination(req,file,cb) → folder
        ├─ storage.filename(req,file,cb)    → name
        ├─ streams bytes to disk (or RAM)
        ├─ checks limits.fileSize while streaming (aborts if exceeded)
        └─ sets req.file / req.files
        │
        ▼
route handler runs (req.body + req.file ready)
        │
        ▼
(if error) → error middleware → MulterError handling
```

---

## 8. Annotated example — image upload

```js
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";

const storage = multer.diskStorage({
  // Destination: static string is fine.
  // NOTE: Multer does NOT create this folder — ensure it exists.
  destination: (req, file, cb) => cb(null, "public"),

  // Filename:
  // - randomUUID() avoids Date.now() collisions
  // - path.extname() avoids path traversal in originalname
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${randomUUID()}${ext}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MiB
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Only JPEG/PNG/WEBP allowed"));
    }
    cb(null, true);
  },
});
```

---

## 9. Handling PDF files

PDFs are handled by **whitelisting `application/pdf`** in `fileFilter` and using a larger size limit.

```js
export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MiB — PDFs are larger than images
  fileFilter: (req, file, cb) => {
    const allowed = ["application/pdf"];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Only PDF files are allowed"));
    }
    cb(null, true);
  },
});
```

### Notes for PDFs
- **MIME type is the key, not the extension.**
  `file.mimetype` is the client-declared type and can be spoofed.
  For real security, verify **magic bytes** (PDF starts with `%PDF-`) using a library like `file-type`.
- **Size limits should be tuned** — 5 MB may be too small for PDFs; use 10–20 MB per business needs.
- **Status codes** — return `413` for `LIMIT_FILE_SIZE`, `415` for wrong MIME.
- **Static access** — mount the folder:
  ```js
  app.use("/uploads", express.static("public"));
  ```
- **Extension safety** — generate names with `randomUUID()` + `path.extname()`.

---

## 10. Quick decision cheat sheet

| Question | Answer |
|---|---|
| Where do files go? | `memoryStorage` (you handle it) or `diskStorage` (Multer writes it) |
| One file or many? | `.single()` / `.array()` / `.fields()` |
| Restrict type? | `fileFilter` on `file.mimetype` |
| Restrict size/count? | `limits` |
| Handle errors? | catch `MulterError` in error middleware |
| Static serving? | `app.use("/uploads", express.static("public"))` |