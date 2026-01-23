# Data Model: AI-Native Physical AI & Humanoid Robotics Textbook

## Overview

This document defines the key entities and structures for the AI-Native Physical AI & Humanoid Robotics textbook. Since this is a documentation project rather than a traditional software application, the "data model" represents the organizational structure and content entities of the textbook.

## Content Entities

### Chapter
- **Name**: Unique identifier for the chapter (e.g., "chapter-1", "chapter-2")
- **Title**: Full title of the chapter
- **WordCount**: Target word count (between 1500-2500)
- **Sections**: List of section entities that comprise the chapter
- **LearningObjectives**: List of specific, measurable outcomes for the chapter
- **Illustrations**: List of image references used in the chapter

### Section
- **Name**: Unique identifier for the section
- **Title**: Full title of the section
- **Content**: Main content of the section in Markdown format
- **WordCount**: Approximate word count for the section
- **LearningObjectives**: Specific learning objectives for this section
- **CodeExamples**: List of code examples included in the section

### LearningObjective
- **Id**: Unique identifier for the objective
- **Description**: Clear, measurable statement of what the student should understand
- **ChapterId**: Reference to the parent chapter
- **AssessmentMethod**: How the objective will be validated

### CodeExample
- **Id**: Unique identifier for the example
- **Title**: Brief description of what the example demonstrates
- **Language**: Programming language or pseudocode
- **Content**: The actual code in Markdown format
- **Explanation**: Text explaining the code's purpose and functionality
- **SectionId**: Reference to the parent section

### Illustration
- **Id**: Unique identifier for the illustration
- **FileName**: Name of the image file in the images/ directory
- **AltText**: Descriptive text explaining the concept being illustrated
- **Caption**: Brief caption for the image
- **ChapterId**: Reference to the chapter where the illustration appears
- **SectionId**: Reference to the specific section where the illustration appears

### Reference
- **Id**: Unique identifier for the reference
- **Citation**: Full APA-style citation
- **Url**: Link to the original source (if applicable)
- **UsedInSectionIds**: List of sections where this reference is cited

## Relationships

- A **Chapter** contains many **Sections**
- A **Chapter** has many **LearningObjectives**
- A **Chapter** uses many **Illustrations**
- A **Section** may contain many **CodeExamples**
- A **Section** may cite many **References**
- A **LearningObjective** belongs to one **Chapter**
- An **Illustration** belongs to one **Chapter** and optionally one **Section**
- A **CodeExample** belongs to one **Section**
- A **Reference** may be used in many **Sections**

## Validation Rules

- Each **Chapter** must have between 1500-2500 words
- Each **Chapter** must have at least 3 learning objectives
- Each **CodeExample** must be less than 20 lines to maintain focus on conceptual understanding
- Each **Illustration** must have descriptive alt text that explains the concept without requiring the image
- Each **Reference** must follow APA citation style
- All content must align with the project constitution's principles

## State Transitions (Content Lifecycle)

- **Draft**: Initial content creation
- **Reviewed**: Content reviewed by subject matter expert
- **Approved**: Content approved for publication
- **Published**: Content deployed to the live site