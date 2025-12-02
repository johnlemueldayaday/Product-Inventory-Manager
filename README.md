Laravel Setup Guide

This project requires several installation and setup steps before running the application. Follow the instructions below to properly configure the environment.

Prerequisites

Make sure the following are installed on your system:

PHP

Composer

Node.js and NPM

Git

Laravel Installer

Project Setup Steps
1. Initialize Git

Make sure you are inside the project folder, then run:

git init

2. Install Laravel Dependencies

Install the Laravel installer:

composer global require laravel/installer


Install Laravel UI:

composer global require laravel/ui


Update project dependencies:

composer update

3. Set Up the Frontend

Install React scaffolding:

php artisan ui react


Install Node dependencies:

npm install


Run the frontend watcher:

npm run watch

4. Open a New Terminal for Backend Setup

Generate an application key:

php artisan key:generate


Run database migrations:

php artisan migrate


Start the Laravel development server:

php artisan serve
