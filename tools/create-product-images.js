const fs = require("fs");
const path = require("path");
const readline = require("readline");
const sharp = require("sharp");

const MAX_BYTES = 2 * 1024 * 1024;
const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".tiff", ".bmp", ".webp", ".avif"]);

const question = (rl, prompt) => new Promise((resolve) => rl.question(prompt, resolve));

function stripQuotes(input) {
  return input.trim().replace(/^['\"]|['\"]$/g, "");
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function getImageFilesRecursively(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      results.push(...getImageFilesRecursively(fullPath));
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (SUPPORTED_EXTENSIONS.has(ext)) {
      results.push(fullPath);
    }
  }

  return results;
}

async function compressToUnderLimit(inputPath) {
  const widthAttempts = [null, 3840, 2560, 1920, 1600, 1280, 1024, 800, 640];
  const qualityAttempts = [85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30];

  let bestBuffer = null;
  let bestBytes = Number.POSITIVE_INFINITY;

  for (const width of widthAttempts) {
    for (const quality of qualityAttempts) {
      let pipeline = sharp(inputPath).rotate();

      if (width !== null) {
        pipeline = pipeline.resize({
          width,
          withoutEnlargement: true,
          fit: "inside",
        });
      }

      const outputBuffer = await pipeline
        .webp({ quality, effort: 5 })
        .toBuffer();

      if (outputBuffer.length < bestBytes) {
        bestBuffer = outputBuffer;
        bestBytes = outputBuffer.length;
      }

      if (outputBuffer.length <= MAX_BYTES) {
        return {
          buffer: outputBuffer,
          bytes: outputBuffer.length,
          withinLimit: true,
          width,
          quality,
        };
      }
    }
  }

  return {
    buffer: bestBuffer,
    bytes: bestBytes,
    withinLimit: false,
    width: null,
    quality: null,
  };
}

(async () => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const sourcePathInput = await question(rl, "Source folder path: ");
  const destinationPathInput = await question(rl, "Destination folder path: ");
  const renamePrefixInput = await question(rl, "Rename prefix (e.g. gallery_image): ");
  rl.close();

  const sourceFolder = stripQuotes(sourcePathInput);
  const destinationFolder = stripQuotes(destinationPathInput);
  const renamePrefix = renamePrefixInput.trim();

  if (!sourceFolder) {
    console.error("Source folder path cannot be empty.");
    process.exit(1);
  }

  if (!destinationFolder) {
    console.error("Destination folder path cannot be empty.");
    process.exit(1);
  }

  if (!renamePrefix) {
    console.error("Rename prefix cannot be empty.");
    process.exit(1);
  }

  if (!fs.existsSync(sourceFolder) || !fs.statSync(sourceFolder).isDirectory()) {
    console.error(`Source folder does not exist or is not a directory: ${sourceFolder}`);
    process.exit(1);
  }

  ensureDir(destinationFolder);

  const imageFiles = getImageFilesRecursively(sourceFolder);
  if (imageFiles.length === 0) {
    console.log("No supported images found under source folder.");
    process.exit(0);
  }

  console.log(`Found ${imageFiles.length} image(s). Starting compression and move...\n`);

  let successCount = 0;
  let failureCount = 0;

  for (let i = 0; i < imageFiles.length; i += 1) {
    const inputPath = imageFiles[i];
    const newName = `${renamePrefix}_${String(i + 1).padStart(3, "0")}.webp`;
    const outputPath = path.join(destinationFolder, newName);

    try {
      const result = await compressToUnderLimit(inputPath);
      fs.writeFileSync(outputPath, result.buffer);
      fs.unlinkSync(inputPath);

      const sizeInMb = (result.bytes / (1024 * 1024)).toFixed(2);
      if (result.withinLimit) {
        console.log(`  ✓ ${path.basename(inputPath)} -> ${newName} (${sizeInMb} MB)`);
      } else {
        console.log(`  ! ${path.basename(inputPath)} -> ${newName} (${sizeInMb} MB, best effort)`);
      }

      successCount += 1;
    } catch (error) {
      console.error(`  ✗ ${path.basename(inputPath)}: ${error.message}`);
      failureCount += 1;
    }
  }

  console.log("\nCompleted.");
  console.log(`Success: ${successCount}`);
  console.log(`Failed: ${failureCount}`);
})();
