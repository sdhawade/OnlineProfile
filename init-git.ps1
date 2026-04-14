# init-git.ps1
Write-Host "Initializing Git Repository..." -ForegroundColor Cyan

# Check if git exists
if (!(Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Git is not installed or not in PATH." -ForegroundColor Red
    exit 1
}

# Initialize repository
git init

# The create-astro minimal template generates a standard .gitignore.
# Let's ensure 'imports' processing isn't committing raw .docx unless requested, but we DO commit the generated .md files inside src/content.
$gitignoreExtensions = @("imports/*.docx")
foreach ($ext in $gitignoreExtensions) {
    if (!(Select-String -Path .gitignore -Pattern $ext -Quiet)) {
        Add-Content -Path .gitignore -Value "`n$ext"
    }
}

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit ✨"

Write-Host "Git repository successfully initialized and first commit created." -ForegroundColor Green
Write-Host "Next, create a repository on GitHub/GitLab, and run:" -ForegroundColor Yellow
Write-Host "  git remote add origin <URL>"
Write-Host "  git push -u origin main"
