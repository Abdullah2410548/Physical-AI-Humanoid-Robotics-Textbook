import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */
const sidebars: SidebarsConfig = {
  // Manual sidebar configuration for the AI-Native Textbook
  tutorialSidebar: [
    {
      type: 'category',
      label: 'Introduction',
      items: ['intro'],
    },
    {
      type: 'category',
      label: 'Chapter 1: ROS 2 & Humanoid Robots',
      items: [
        'chapter-1/index',
        'chapter-1/ros2-architecture-overview',
        'chapter-1/nodes-topics-services',
        'chapter-1/physical-ai-embodied-intelligence',
        'chapter-1/digital-ai-physical-systems',
        'chapter-1/python-agents-rclpy',
        'chapter-1/minimal-ros2-example',
        'chapter-1/urdf-humanoid-robots',
      ],
    },
    {
      type: 'category',
      label: 'Chapter 2: Simulation & Digital Twins',
      items: [
        'chapter-2/index',
        'chapter-2/simulation-critical-physical-ai',
        'chapter-2/gazebo-digital-twin',
        'chapter-2/physics-gravity-collisions',
        'chapter-2/simulating-sensors',
        'chapter-2/perception-navigation-basics',
        'chapter-2/nvidia-isaac-overview',
        'chapter-2/voice-to-action-architecture',
        'chapter-2/capstone-demo-architecture',
      ],
    },
  ],
};

export default sidebars;
