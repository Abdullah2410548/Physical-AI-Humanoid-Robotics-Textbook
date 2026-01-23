# Quickstart Guide: AI-Native Physical AI & Humanoid Robotics Textbook

## Overview

This guide provides a quick introduction to the AI-Native Physical AI & Humanoid Robotics textbook project. It explains how to navigate, understand, and contribute to the textbook content.

## Project Structure

The textbook is organized as a Docusaurus documentation site with the following structure:

```
docs/
├── chapter-1/                    # Chapter 1: The Robotic Nervous System
│   ├── index.md                  # Main chapter page
│   ├── physical-ai-embodied-intelligence.md
│   ├── digital-ai-physical-systems.md
│   ├── ros2-architecture-overview.md
│   ├── nodes-topics-services.md
│   ├── python-agents-rclpy.md
│   ├── urdf-humanoid-robots.md
│   └── minimal-ros2-example.md
├── chapter-2/                    # Chapter 2: Simulated Humanoid & AI-Robot Brain
│   ├── index.md                  # Main chapter page
│   ├── simulation-critical-physical-ai.md
│   ├── gazebo-digital-twin.md
│   ├── physics-gravity-collisions.md
│   ├── simulating-sensors.md
│   ├── nvidia-isaac-overview.md
│   ├── perception-navigation-basics.md
│   ├── voice-to-action-architecture.md
│   └── capstone-demo-architecture.md
├── images/                       # Image assets
└── intro.md                      # Introduction to the textbook
```

## Getting Started Reading

1. Start with `intro.md` to understand the textbook's purpose and approach
2. Proceed to Chapter 1 (`docs/chapter-1/index.md`) to learn about ROS 2 as the robotic nervous system
3. Continue to Chapter 2 (`docs/chapter-2/index.md`) to explore simulation and AI perception
4. Each chapter builds on the previous one, so reading in sequence is recommended

## Key Concepts Covered

### Chapter 1: The Robotic Nervous System
- Physical AI and embodied intelligence fundamentals
- How ROS 2 functions as a robotic nervous system
- ROS 2 architecture: nodes, topics, and services
- Python agents communicating with robots via rclpy
- Humanoid robot structure using URDF

### Chapter 2: Simulated Humanoid & AI-Robot Brain
- Why simulation is critical for Physical AI
- Gazebo as a digital twin environment
- Physics simulation, gravity, and collisions
- Sensor simulation (conceptual overview)
- NVIDIA Isaac for AI perception
- Voice-to-action architecture connecting Whisper and ROS 2

## Contributing to the Textbook

1. Ensure all content aligns with the project constitution:
   - Technical accuracy with official documentation
   - Educational clarity for CS/Robotics audiences
   - Reproducibility of concepts in simulation
   - Focus on embodied intelligence
   - Simulation-first approach
   - Minimalist content focusing on essentials

2. Follow the writing standards:
   - Markdown format compatible with Docusaurus
   - Minimal, illustrative code examples that are copy-paste ready
   - Image placeholders using Markdown syntax
   - APA-style citations where necessary

3. Maintain the word count requirements:
   - Each chapter should be between 1500-2500 words
   - Sections should be balanced to meet this requirement

## Building and Previewing

To build and preview the textbook locally:

1. Install Node.js 18+ and npm
2. Navigate to the textbook repository root
3. Install Docusaurus dependencies: `npm install`
4. Start the development server: `npm run start`
5. View the textbook at `http://localhost:3000`

## Quality Assurance

Before finalizing any content, ensure:

- Technical accuracy verified against official ROS 2, Gazebo, and NVIDIA Isaac documentation
- Content is clear and understandable for the target audience
- All code examples are minimal and illustrative
- Learning objectives are met
- Word count requirements are satisfied
- No plagiarism (all content original)
- Proper citations in APA format