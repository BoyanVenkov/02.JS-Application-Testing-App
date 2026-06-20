const { test, describe, beforeEach, afterEach, beforeAll, afterAll, expect } = require('@playwright/test');
const { chromium } = require('playwright');

const host = 'http://localhost:3000';

let browser;
let context;
let page;

let user = {
    email: "",
    password: "123456",
    confirmPass: "123456",
};

let recipeName = "";

describe("e2e tests", () => {
    beforeAll(async () => {
        browser = await chromium.launch();
    });

    afterAll(async () => {
        await browser.close();
    });

    beforeEach(async () => {
        context = await browser.newContext();
        page = await context.newPage();
    });

    afterEach(async () => {
        await page.close();
        await context.close();
    });

    describe("authentication", () => {
        test("Register with valid data", async () => {
            await page.goto(host);
            await page.click('text=Register');
            await page.waitForSelector('form');

            user.email = `guest${Date.now()}@test.com`;

            await page.fill('input[name="email"]', user.email);
            await page.fill('input[name="password"]', user.password);
            await page.fill('input[name="re-password"]', user.confirmPass); 
            
            await page.click('button[type="submit"]');

            // Assertions
            await expect(page).toHaveURL(host + '/');
            await expect(page.locator('text=Logout')).toBeVisible();
        });

        test("Login with valid data", async () => {
            await page.goto(host);
            await page.click('text=Login');
            await page.waitForSelector('form');

            await page.fill('input[name="email"]', user.email);
            await page.fill('input[name="password"]', user.password);
            
            await page.click('button[type="submit"]');

            // Assertions
            await expect(page).toHaveURL(host + '/');
            await expect(page.locator('text=Logout')).toBeVisible();
        });

        test("Logout from the application", async () => {
            // Log in first
            await page.goto(host);
            await page.click('text=Login');
            await page.waitForSelector('form');
            await page.fill('input[name="email"]', user.email);
            await page.fill('input[name="password"]', user.password);
            await page.click('button[type="submit"]');

            await page.click('text=Logout');

            await expect(page.locator('text=Login')).toBeVisible();
            await expect(page).toHaveURL(host + '/');
        });
    });

    describe("navbar", () => {

        test("Navigation for Logged-In User Testing", async () => {
            // Log in first
            await page.goto(host);
            await page.click('text=Login');
            await page.fill('input[name="email"]', user.email);
            await page.fill('input[name="password"]', user.password);
            await page.click('button[type="submit"]');


            await expect(page.locator('text=Home')).toBeVisible();
            await expect(page.locator('text=Discover')).toBeVisible();
            await expect(page.locator('text=Search')).toBeVisible();
            await expect(page.locator('text=Create Recipe')).toBeVisible();
            await expect(page.locator('text=Logout')).toBeVisible();


            await expect(page.locator('text=Login')).not.toBeVisible();
            await expect(page.locator('text=Register')).not.toBeVisible();
        });

        test("Navigation for Guest User Testing", async () => {
            await page.goto(host);

            await expect(page.locator('text=Home')).toBeVisible();
            await expect(page.locator('text=Discover')).toBeVisible();
            await expect(page.locator('text=Search')).toBeVisible();
            await expect(page.locator('text=Login')).toBeVisible();
            await expect(page.locator('text=Register')).toBeVisible();

            await expect(page.locator('text=Create Recipe')).not.toBeVisible();
            await expect(page.locator('text=Logout')).not.toBeVisible();
        });
    });

    describe("CRUD", () => {
        test("Create a Recipe", async () => {

            await page.goto(host);
            await page.click('text=Login');
            await page.fill('input[name="email"]', user.email);
            await page.fill('input[name="password"]', user.password);
            await page.click('button[type="submit"]');

            await page.click('text=Create Recipe');
            await page.waitForSelector('form');

            recipeName = `Delicious Dish ${Date.now()}`;

            await page.fill('input[name="name"]', recipeName);
            await page.fill('input[name="image"]', 'https://via.placeholder.com/150');
            await page.fill('input[name="preparationTime"]', '30 minutes');
            await page.fill('input[name="sharedBy"]', 'Master Chef');
            await page.fill('input[name="cuisineType"]', 'Italian');
            await page.fill('textarea[name="steps"]', '1. Boil water. 2. Cook pasta. 3. Enjoy.');

            await page.click('button[type="submit"]');

            await expect(page).toHaveURL(host + '/discover');
            await expect(page.locator(`text=${recipeName}`)).toBeVisible();
        });

        test("Edit a Recipe", async () => {

            await page.goto(host);
            await page.click('text=Login');
            await page.fill('input[name="email"]', user.email);
            await page.fill('input[name="password"]', user.password);
            await page.click('button[type="submit"]');

            await page.click('nav >> text=Search'); 
            await page.fill('input[name="search"]', recipeName); 
            await page.click('button:has-text("Search")');

            await page.click(`text=${recipeName}`);

            await page.click('text=Edit');
            await page.waitForSelector('form');

            recipeName = recipeName + " - Edited";
            await page.fill('input[name="name"]', recipeName);
            
            await page.click('button[type="submit"]');

            await expect(page.locator(`text=${recipeName}`)).toBeVisible();
        });

        test("Delete a Recipe", async () => {

            page.on('dialog', dialog => dialog.accept());

            await page.goto(host);
            await page.click('text=Login');
            await page.fill('input[name="email"]', user.email);
            await page.fill('input[name="password"]', user.password);
            await page.click('button[type="submit"]');

            await page.click('nav >> text=Search');
            await page.fill('input[name="search"]', recipeName);
            await page.click('button:has-text("Search")');

            await page.click(`text=${recipeName}`);

            await page.click('text=Delete');

            await expect(page).toHaveURL(host + '/discover');
            await expect(page.locator(`text=${recipeName}`)).not.toBeVisible();
        });
    });
});