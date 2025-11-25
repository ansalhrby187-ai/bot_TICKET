# Ticket Bot - Discord Ticket Management System

## Overview

A Discord bot implementing a comprehensive ticket management system with a professional dropdown menu interface. The bot allows users to create support tickets by selecting from predefined or custom products, with automatic admin notifications and customizable commands. Built using Discord.js v14 with a simple JSON-based file storage system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Core Design Pattern
- **Event-driven command system**: Uses Discord.js client events with a command handler pattern
- **Modular command structure**: Each command is a separate module in `/commands` directory, loaded dynamically at startup
- **File-based data persistence**: JSON file storage via custom database abstraction layer

### Frontend Architecture (Discord UI)
- **Menu-based ticket creation**: StringSelectMenuBuilder for product selection instead of traditional buttons
- **Embed-rich messaging**: All interactions use Discord embeds for consistent, professional appearance
- **Interactive components**: Dropdown menus for ticket creation with customizable product options

### Backend Architecture
- **Bot framework**: Discord.js v14 with Gateway intents for guilds, messages, and members
- **Command handler**: Collection-based command storage with prefix-based message parsing (default: `-`)
- **Permission system**: Role-based admin verification using Discord's PermissionFlagsBits

### Data Storage Solution
- **Storage method**: Custom JSON file-based database (`database.js`)
- **Data structure**: Key-value store with guild-scoped data
- **Stored entities**:
  - Custom commands per guild (`customCommands_{guildId}`)
  - Admin roles per guild (`adminRoles_{guildId}`)
  - Custom products per guild (`products_{guildId}`)
  - Ticket category channel IDs (`ticketCategory_{guildId}`)
- **No external database**: All data persisted in `database.json` file

### Channel Management
- **Dynamic channel creation**: Creates ticket category and channels programmatically
- **Permission-based access**: Ticket channels restricted to ticket creator and admin roles
- **Two-step closure system**: 
  - Close: Instantly hides from user, visible only to admins for review
  - Archive: Permanent deletion after admin review (use `-archive` command)
- **Smart permissions**: When ticket closed, user loses access while admins retain visibility

### Notification System
- **Admin alerts**: DM notifications to users with admin roles when tickets are created
- **No ping mentions**: Uses direct messages instead of channel mentions to reduce noise
- **Custom welcome messages**: Personalized greeting with mention: "@username يا روحي كيف نقدر نساعدك؟ اكتب الي تحتاجه بظبط!"

### Product Management
- **Default products**: 4 built-in products (Support, Perm Spoofer, Temp Spoofer, Black Ops Hack)
- **Extensible system**: Unlimited custom product additions via `-add product` command
- **Menu-driven selection**: Products displayed in dropdown menu with descriptions

## External Dependencies

### NPM Packages
- **discord.js** (v14.14.1): Core Discord API wrapper and bot framework
- **dotenv** (v16.3.1): Environment variable management for bot token and configuration
- **chalk** (v4.1.1): Terminal string styling for colorful console output
- **figlet** (v1.7.0): ASCII art generator for startup banner
- **archiver** (v6.0.1): ZIP file creation for source code distribution
- **express** (v4.18.2): Web server (included but not actively used in current implementation)

### Discord API
- **Gateway intents**: Guilds, GuildMessages, MessageContent, GuildMembers
- **Partials**: Channel and Message partials for uncached data handling
- **Permissions**: Administrator checks via PermissionFlagsBits

### Environment Variables
- `Pirt_YT`: Discord bot token (non-standard naming convention)
- `PREFIX`: Command prefix (defaults to `-`)

### File System
- **Configuration**: `.env` file for sensitive credentials
- **Data persistence**: `database.json` for runtime data storage
- **Command modules**: Individual `.js` files in `/commands` directory
- **Archive generation**: Temporary ZIP file creation for source distribution

## Recent Updates (Latest Session)

### Ticket System Improvements
- **Updated greeting message**: Removed "سيتم الرد باقرب وقت" (will reply soon), now uses "يا روحي كيف نقدر نساعدك؟ اكتب الي تحتاجه بظبط!" with user mention
- **Instant ticket closure**: Tickets close immediately without delay message - removes user access while preserving admin visibility
- **Removed review notification**: Closed tickets no longer show "سيبقى متاحاً للإدارة للمراجعة" message
- **Auto-update on source distribution**: `-give source @user` now automatically updates bot to latest version before sending

### Commands
- `-close`: Instantly hides ticket from user, visible only to admins
- `-archive`: Permanently deletes closed ticket after review
- `-give source @user`: Distributes latest source code with automatic update