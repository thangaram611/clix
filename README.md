# clix-ai - Terminal Assistant

A CLI tool that converts natural language to terminal commands using AI.

## Features

- **Context Aware**: Knows your OS, Shell, and CWD.
- **History Aware**: Uses your recent command history for better suggestions.
- **Interactive UI**: Built with Ink for a smooth terminal experience.
- **Safe**: Always asks for confirmation before execution.
- **Multi-Provider**: Supports OpenAI, Ollama, Google Gemini, and OpenRouter.

## Install

```bash
$ npm install --global clix-ai
```

## Setup

Before verifying commands, you need to configure your preferred AI provider.

```bash
$ clix config
```

This interactive wizard will guide you through:

1. Selecting an AI Provider (Google Gemini, OpenAI, Ollama, etc.)
2. Setting up API Keys
3. Choosing a Model

## Usage

```bash
$ clix
```

### Options

```
  --query, -q    Text to convert to commands
  --provider     Override configured provider
  --model        Override configured model
  --api-key, -k  Override configured API key
```

### Examples

```bash
# Interactive mode
$ clix

# Quick query
$ clix --query="create a new file"

# Use a specific provider for one-off command
$ clix --provider google --model gemini-1.5-flash
```
