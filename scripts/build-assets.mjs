import { copyFile, mkdir, readdir } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packages = join(root, "node_modules");

async function copyTree(source, destination) {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const sourcePath = join(source, entry.name);
    const destinationPath = join(destination, entry.name);
    if (entry.isDirectory()) {
      await copyTree(sourcePath, destinationPath);
    } else {
      await mkdir(dirname(destinationPath), { recursive: true });
      await copyFile(sourcePath, destinationPath);
    }
  }
}

await build({
  entryPoints: [join(root, "src/js/firebase-client.js")],
  outfile: join(root, "assets/js/firebase-client.js"),
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["es2020"],
  minify: true,
  sourcemap: false
});

const vendors = [
  ["bootstrap-icons/font", "assets/vendor/bootstrap-icons/font"],
  ["sweetalert2/dist/sweetalert2.all.min.js", "assets/vendor/sweetalert2/sweetalert2.all.min.js"],
  ["sweetalert2/dist/sweetalert2.min.css", "assets/vendor/sweetalert2/sweetalert2.min.css"],
  ["swiper/swiper-bundle.min.js", "assets/vendor/swiper/swiper-bundle.min.js"],
  ["swiper/swiper-bundle.min.css", "assets/vendor/swiper/swiper-bundle.min.css"],
  ["aos/dist/aos.js", "assets/vendor/aos/aos.js"],
  ["aos/dist/aos.css", "assets/vendor/aos/aos.css"]
];

for (const [sourceRelative, destinationRelative] of vendors) {
  const source = join(packages, sourceRelative);
  const destination = join(root, destinationRelative);
  if (sourceRelative.endsWith("/font")) {
    await copyTree(source, destination);
  } else {
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(source, destination);
  }
}

console.log(`Built local browser assets from ${relative(root, packages)}.`);
