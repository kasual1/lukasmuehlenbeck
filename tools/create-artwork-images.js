const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const readline = require("readline");

const SUPPORTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".tiff", ".bmp", ".webp", ".avif"];
const SIZE = 400;

const question = (rl, q) => new Promise((resolve) => rl.question(q, resolve));

(async () => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const folderPath = (await question(rl, "Enter folder path: ")).trim().replace(/^["']|["']$/g, "");
  const filePrefix = (await question(rl, "Enter filename prefix: ")).trim();
  rl.close();

  if (!filePrefix) {
    console.error("Filename prefix cannot be empty.");
    process.exit(1);
  }

  if (!fs.existsSync(folderPath)) {
    console.error(`Folder not found: ${folderPath}`);
    process.exit(1);
  }

  const files = fs.readdirSync(folderPath).filter((f) => {
    const ext = path.extname(f).toLowerCase();
    return SUPPORTED_EXTENSIONS.includes(ext) && fs.statSync(path.join(folderPath, f)).isFile();
  });

  if (files.length === 0) {
    console.log("No supported images found in the folder.");
    process.exit(0);
  }

  console.log(`Processing ${files.length} image(s)...\n`);

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const inputPath = path.join(folderPath, file);
    const outputName = `${filePrefix}_${i + 1}.webp`;
    const tempPath = path.join(folderPath, outputName + ".tmp");
    const outputPath = path.join(folderPath, outputName);

    try {
      await sharp(inputPath)
        .resize(SIZE, SIZE, { fit: "cover", position: "center" })
        .webp({ quality: 80 })
        .toFile(tempPath);

      fs.unlinkSync(inputPath);
      fs.renameSync(tempPath, outputPath);

      console.log(`  ✓ ${file} → ${outputName}`);
    } catch (err) {
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      console.error(`  ✗ ${file}: ${err.message}`);
    }
  }

  console.log("\nDone.");
})();
