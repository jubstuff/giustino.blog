---
title: "The importance of developing in a good environment"
date: 2015-03-30T11:12:49+02:00
lang: "en"
categories: ["coding-horror","php"]
tags: ["devlife","method-chaining","php4","php5"]
cover: "/wp-content/uploads/2015/03/clouds.jpg"
---

No, I’m not talking about that strange smell in your room.

This is a story that happened to me a while ago. It was certainly my fault, I could be more cautious, but in the end the net result was positive.

First job, first delivery, first meeting to check my work.  
Imagine: I was awake all night studying the codebase in every detail, fixing all the warnings.  
Refactoring, test, comments: you name it. I wanted to show that I was working good.

I arrived in time, turned on the PC to show off my work.  
_“No, let’s try it directly on the server!”_ – my boss said – _“Have you updated the database?”_  
_“Yes, I’ve added the necessary fields. Here’s the dump.”_

Brilliant! Impeccable!

I upload the application. “Well, let’s try to add a record…” BAAAM.  
A dreadful white screen with this error:

```
syntax error, unexpected T_OBJECT_OPERATOR in File.php on line 68
```

Panic. Alarm. Alarm. It couldn’t be. Obviously, _it works on my machine_.  
I checked row 68, there was only a simple query:

```php
$var = $DB->Execute($sqlQuery)->FetchRow();
```

What could be wrong with this row? I didn’t touch anything. A simple [method chaining](http://en.wikipedia.org/wiki/Method_chaining). Simple? Really?

How could I know that the _simple_ method chaining wasn’t a core feature of PHP4? And I developed on PHP5 version. So, thank you, try better next time.

Luckily, the latest version was also installed on the server, so it was only a matter to switch.  
But it could not be so. And I would have had to split all the lines like:

```php
$result = $DB->Execute($sqlQuery);
$var = $result->FetchRow();
```

The moral of the story is: try to work as closely as possible to the production state. The results could be unpredictable.  
And now, if you ask me, open your window and let the fresh air come in.
