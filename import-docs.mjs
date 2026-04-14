import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';
import TurndownService from 'turndown';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const turndownService = new TurndownService();

// We define our 3 import locations and where their markdown files should be emitted
const sources = [
    { type: 'resume', src: 'imports/resume', dest: 'src/pages/resume', isCollection: false },
    { type: 'projects', src: 'imports/projects', dest: 'src/content/projects', isCollection: true },
    { type: 'blogs', src: 'imports/blogs', dest: 'src/content/blogs', isCollection: true }
];

const imagesDir = path.join(__dirname, 'public/images/imports');
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}

// Extract images to the public directory so they render nicely rather than using base64 text blooms
const options = {
    convertImage: mammoth.images.imgElement(function(image) {
        return image.read("base64").then(function(imageBuffer) {
            const hash = Math.random().toString(36).substring(7);
            const ext = image.contentType.split('/')[1] || 'png';
            const name = `img_${hash}.${ext}`;
            fs.writeFileSync(path.join(imagesDir, name), Buffer.from(imageBuffer, 'base64'));
            return { src: `/images/imports/${name}` };
        });
    })
};

async function processFile(filePath, destDir, type, isCollection) {
    const filename = path.parse(filePath).name;
    // To avoid routing conflicts, if it's the resume, maybe we just call the file `index.md` inside `src/pages/resume` or root
    let destPath = path.join(__dirname, destDir, `${filename}.md`);
    if (type === 'resume') {
        destPath = path.join(__dirname, 'src/pages', 'resume.md'); 
    }
    
    console.log(`Processing ${filePath} ...`);
    const result = await mammoth.convertToHtml({ path: filePath }, options);
    let html = result.value; 
    let markdown = turndownService.turndown(html);
    
    if (isCollection) {
        let frontmatter = `---\n`;
        frontmatter += `title: "${filename.replace(/-/g, ' ')}"\n`;
        frontmatter += `date: ${new Date().toISOString()}\n`;
        if (type === 'blogs') frontmatter += `draft: false\n`;
        frontmatter += `---\n\n`;
        markdown = frontmatter + markdown;
    } else {
        // Resume specific frontmatter
        let mdFrontmatter = `---\nlayout: ../layouts/BaseLayout.astro\ntitle: "Resume"\n---\n\n`;
        markdown = mdFrontmatter + markdown;
    }
    
    const fullDestDir = path.dirname(destPath);
    if (!fs.existsSync(fullDestDir)) fs.mkdirSync(fullDestDir, { recursive: true });

    fs.writeFileSync(destPath, markdown);
    console.log(`Saved to ${destPath}`);
}

async function run() {
    console.log("Starting Word Document Import...");
    let processed = 0;
    for (const source of sources) {
        const srcPath = path.join(__dirname, source.src);
        if (!fs.existsSync(srcPath)) {
            fs.mkdirSync(srcPath, { recursive: true });
        }
        
        const files = fs.readdirSync(srcPath).filter(f => f.endsWith('.docx'));
        for (const f of files) {
            await processFile(path.join(srcPath, f), source.dest, source.type, source.isCollection);
            processed++;
        }
    }
    
    if (processed === 0) {
        console.log("No .docx files found in imports/ folders. Place files there to import.");
    } else {
        console.log(`Import complete! Processed ${processed} files.`);
    }
}

run().catch(err => console.error(err));
