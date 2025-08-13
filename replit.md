# Robot Racing 3D Game

## Overview

This is a 3D racing game built with React Three Fiber where players control a robot racer competing against AI opponents on a circular track. The game features real-time 3D graphics, physics-based movement, lap tracking, and immersive audio. Players use keyboard controls (WASD/Arrow keys) to navigate their robot around the track while competing for the best lap times and race positions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the main application framework
- **React Three Fiber** for 3D rendering and scene management, providing a declarative approach to Three.js
- **Three.js** as the underlying 3D graphics engine for rendering robots, track, and visual effects
- **Radix UI** components for consistent, accessible UI elements and overlays
- **Tailwind CSS** for styling and responsive design
- **Vite** as the build tool and development server

### Game Architecture
- **Component-based 3D scene**: Modular game components (Player, AIBot, RaceTrack, GameCamera, etc.)
- **State management via Zustand**: Separate stores for game state, racing data, and audio management
- **Physics simulation**: Custom physics implementation for vehicle movement and collision detection
- **AI system**: Waypoint-based navigation for bot racers with randomized behavior patterns

### State Management Pattern
- **useGame**: Controls overall game phases (ready, playing, ended) and transitions
- **useRacing**: Manages race positions, lap tracking, timing, and competition logic
- **useAudio**: Handles sound effects, background music, and audio state

### Backend Architecture
- **Express.js** server with TypeScript for API endpoints and static file serving
- **In-memory storage** implementation with interface for potential database integration
- **Vite integration** for seamless development experience with HMR

### Data Storage Solutions
- **Drizzle ORM** configured for PostgreSQL with schema definitions
- **Neon Database** integration via serverless connection pooling
- **Memory storage** fallback for development and testing scenarios

## External Dependencies

### 3D Graphics and Game Engine
- **Three.js**: Core 3D rendering engine
- **@react-three/fiber**: React renderer for Three.js
- **@react-three/drei**: Utilities and helpers for common 3D patterns
- **@react-three/postprocessing**: Visual effects and post-processing pipeline

### Database and ORM
- **@neondatabase/serverless**: Serverless PostgreSQL connection driver
- **Drizzle ORM**: Type-safe database operations and schema management
- **drizzle-kit**: Database migration and schema management tools

### UI Framework and Components
- **Radix UI**: Comprehensive component library for accessible UI elements
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **Lucide React**: Icon library for consistent iconography

### Development and Build Tools
- **Vite**: Fast build tool with GLSL shader support for custom materials
- **TypeScript**: Static typing for improved developer experience
- **ESBuild**: Fast JavaScript bundler for production builds

### State Management and Utilities
- **Zustand**: Lightweight state management with subscriptions
- **@tanstack/react-query**: Server state management and caching
- **date-fns**: Date manipulation and formatting utilities

The application uses a modular architecture where each major system (game logic, 3D rendering, state management, audio) is cleanly separated, making it easy to extend with new features like additional tracks, power-ups, or multiplayer functionality.