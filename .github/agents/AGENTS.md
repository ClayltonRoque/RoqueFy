# Project Agents

Custom agents for specialized tasks in the Lyrics Lib project.

## Available Agents

### `/refactor-nav` - Refactor Navigation
Specializes in refactoring the navigation structure from stack-based to folder-based routing. Use this when updating the app's routing system, reorganizing screens, or migrating to a modern navigation pattern.

**Best for:**
- Updating navigation structure
- Migrating routing systems
- Organizing screens into folder-based routes
- Improving navigation architecture

### `/document-features` - Document Features
Analyzes implemented features and creates comprehensive technical documentation. Use this when you want to document completed functionality with architecture explanations and code examples.

**Best for:**
- Creating feature documentation
- Recording implementation details
- Analyzing how features work
- Building knowledge base for the project
- Explaining technical decisions

### `/git-commit` - Git Commit Manager
Creates structured git commits based on tasks, analyzing changes and automatically identifying all related files. Use this when you want to commit changes with proper context and ensure all related files are staged together.

**Best for:**
- Creating semantic commits
- Staging related files automatically
- Linking commits to tasks
- Maintaining clean git history
- Ensuring complete feature commits

## How to Use

In VS Code Chat:
1. Type `/` to see available agents
2. Select the agent you need
3. Describe what you want to accomplish
4. The agent will handle the task with specialized knowledge

Example:
```
@refactor-nav Modernize the navigation to use expo-router with folder structure

@document-features Document the music playback feature with architecture details

@git-commit Create a commit for the navigation refactoring with all related files
```
