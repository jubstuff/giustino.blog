---
title: "How to build a website with Eleventy and deploy it on Netlify"
date: 2020-07-28T21:50:57+02:00
lang: "en"
categories: ["thoughts"]
---

Static sites are getting very popular, and for a good reason: they are performant and you can build one for free.

[Eleventy](https://www.11ty.dev/) is a new static site generator that you can use to build a website and host it on [Netlify](https://www.netlify.com/).

In this post I’m going to show you how to build a (simple) website with Eleventy and deploy it on Netlify.

## Prerequisites

I will assume you have:

- Node.js 12.18.0 installed
- A little knowledge about JavaScript and its environment (npm, npm scripts)
- Git installed and a little knowledge about how to setup a git repository, switching branch, etc.
- A little terminal knowledge
- A code editor installed. I will use Visual Studio Code, but you can use whatever you like

## Commit often

I suggest you to commit often, to keep track of the changes you’re making. Whenever you see this symbol, I’m making a git commit ✅.

## Installation

To install Eleventy, create a folder `eleventy-playground`

```jsx
mkdir eleventy-playground && cd eleventy-playground
```

Create a `package.json` file

```bash
npm init -y
```

Then install eleventy

```bash
npm install --save-dev @11ty/eleventy
```

That’s it.

## Project setup

Then open the project in your editor

```bash
code .
```

Before going forward, now it’s a good moment to initialize our git repository

```bash
git init .
```

And create a `.gitignore` file to exclude the `node_modules` folder ✅

```bash
touch .gitignore
```

```
# .gitignore file
node_modules/
```

## Creating and deploying your first website with 11ty

Now’s the moment to build and deploy our first (even if super-simple) website.

When solving complex problems I usually try to connect all the dots with the most simple version of the problem. (This is what Nat Pryce and Steve Freeman authors of [Growing Object-Oriented Software, Guided by Tests](https://www.amazon.com/Growing-Object-Oriented-Software-Guided-Tests/dp/0321503627) call Walking Skeleton).

So our plan is this:

1. Create a one-page website with eleventy
2. Deploy it on Netlify

Once we have the deploy pipeline for this simple website, we will simply evolve it, deploying continuously without having to worry. Let’s start

Create a file `index.md` in the root folder

```bash
touch index.md
```

Then, add some content to it ✅

```
# My website

This is my website, built with Eleventy.
```

Let’s see our masterpiece. Run this command in your terminal

```bash
npx @11ty/eleventy --serve
```

This will compile your website and run a local server for you. By default Eleventy stores all the website files in a folder named `_site`.

You should see something similar in your terminal:

![](/images/esterne/f015b7f6-bde2-49a0-b007-537e6fa78175_eleventy-serve.png)

Just click on the Local link and voilà, here’s your first website built with Eleventy!

![](/images/esterne/68f137e9-c3e8-4ab5-9515-4564b7087ed0_a-simple-website-with-eleveny.png)

It’s not fancy, but it works. I always follow [this principle](https://wiki.c2.com/?MakeItWorkMakeItRightMakeItFast) when working:

1. Make it work
2. Make it right
3. Make it fast

Now let’s deploy this website and make it public.

We’ll use Netlify to host all of our websites. Create an account, and just after that you’ll see this dashboard

![](/images/esterne/5ebdba96-5a4d-49c3-91a4-237f072f0c91_netlify-dashboard.png)

See the drop zone? That’s where we’re going to drag and drop our website files. Like this

![](/images/esterne/e07201ff-9c06-494d-a990-4bf0bba82d69_manual-deploy-on-netlify.png)

## Conclusion

Once finished, Netlify should show you a URL like this [https://vibrant-shockley-4733f1.netlify.app/](https://vibrant-shockley-4733f1.netlify.app/) with your finished website. Congratulations!
