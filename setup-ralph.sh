path="/Users/kazuyukikadota/Documents/repositories/ralph"

mkdir -p scripts/ralph
cp $path/ralph.sh scripts/ralph/
cp $path/CLAUDE.md scripts/ralph/CLAUDE.md

chmod +x scripts/ralph/ralph.sh

mkdir -p .claude/skills

cp -r $path/skills/prd .claude/skills/
cp -r $path/skills/ralph .claude/skills/