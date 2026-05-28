import https from 'https';
import fs from 'fs';

const url = "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/models/obj/male02/male02.obj";

https.get(url, (res) => {
  if (res.statusCode !== 200) {
    console.error(`Failed to download: ${res.statusCode}`);
    return;
  }
  const file = fs.createWriteStream("public/head.obj");
  res.pipe(file);
  file.on("finish", () => {
    file.close();
    console.log("Download successful!");
  });
}).on("error", (err) => {
  console.error("Error: ", err.message);
});
