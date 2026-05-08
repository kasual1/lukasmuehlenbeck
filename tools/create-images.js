const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const { select, input, confirm, number } = require("@inquirer/prompts");

const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".tiff", ".bmp", ".webp", ".avif"]);
const ARTWORKS_DIR = path.resolve(__dirname, "..", "images", "artworks");

function stripQuotes(v) {
  return v.trim().replace(/^['"]|['"]$/g, "");
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function isDirectory(p) {
  return fs.existsSync(p) && fs.statSync(p).isDirectory();
}

function getImageFiles(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (!entry.isFile()) continue;

    const ext = path.extname(entry.name).toLowerCase();
    if (SUPPORTED_EXTENSIONS.has(ext)) {
      results.push(fullPath);
    }
  }

  results.sort((a, b) => path.basename(a).localeCompare(path.basename(b)));

  return results;
}

(async () => {
  const source = await input({
    message: "Source folder:",
    transformer: stripQuotes,
    validate: (v) => isDirectory(stripQuotes(v)) || "Folder not found",
  }).then(stripQuotes);

  const name = await input({
    message: "Image name (used as folder and file prefix):",
    validate: (v) => v.trim().length > 0 || "Cannot be empty",
  }).then((v) => v.trim());

  const mode = await select({
    message: "Mode:",
    choices: [
      { name: "Cropped — crop to exact dimensions (cover)", value: "cropped" },
      { name: "Full — fit within dimensions, no cropping (inside)", value: "full" },
    ],
    loop: false,
  });

  let width, height;

  const isPositiveInt = (v) => (Number.isInteger(v) && v > 0) || "Must be a positive integer";

  if (mode === "cropped") {
    width = await number({
      message: "Width (px, leave empty for auto):",
      validate: (v) => v === undefined || (Number.isInteger(v) && v > 0) || "Must be a positive integer",
    });

    height = await number({
      message: "Height (px, leave empty for auto):",
      validate: (v) => v === undefined || (Number.isInteger(v) && v > 0) || "Must be a positive integer",
    });

    if (!width && !height) {
      width = 400;
      height = 400;
      console.log("  Using default 400×400");
    }
  } else {
    width = await number({
      message: "Max width (px, leave empty for auto):",
      validate: (v) => v === undefined || (Number.isInteger(v) && v > 0) || "Must be a positive integer",
    });

    height = await number({
      message: "Max height (px, leave empty for auto):",
      validate: (v) => v === undefined || (Number.isInteger(v) && v > 0) || "Must be a positive integer",
    });

    if (!width && !height) {
      width = 1920;
      console.log("  Using default max width 1920");
    }
  }

  const files = getImageFiles(source);
  if (files.length === 0) {
    console.log("\nNo supported images found.");
    process.exit(0);
  }

  const destDir = path.join(ARTWORKS_DIR, name);
  const fit = mode === "cropped" ? "cover" : "inside";
  const dimLabel = [width && `${width}w`, height && `${height}h`].filter(Boolean).join("×") || "auto";
  const label = mode === "cropped" ? `${dimLabel} cropped` : `max ${dimLabel}`;

  const confirmed = await confirm({
    message: `Process ${files.length} image(s) as ${label} into ${destDir}?`,
    default: true,
  });

  if (!confirmed) return;

  ensureDir(destDir);
  console.log();

  let success = 0;
  let failed = 0;

  for (let i = 0; i < files.length; i++) {
    const inputPath = files[i];
    const outputName = `${name}_${i + 1}.webp`;
    const tempPath = path.join(destDir, outputName + ".tmp");
    const outputPath = path.join(destDir, outputName);

    try {
      await sharp(inputPath)
        .rotate()
        .resize(width || null, height || null, { fit, position: "center", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(tempPath);

      fs.unlinkSync(inputPath);
      fs.renameSync(tempPath, outputPath);

      const size = fs.statSync(outputPath).size;
      console.log(`  ✓ ${path.basename(inputPath)} → ${outputName} (${(size / 1024).toFixed(0)} KB)`);
      success++;
    } catch (err) {
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      console.error(`  ✗ ${path.basename(inputPath)}: ${err.message}`);
      failed++;
    }
  }

  console.log(`\nDone. ${success} succeeded, ${failed} failed.`);
})();
