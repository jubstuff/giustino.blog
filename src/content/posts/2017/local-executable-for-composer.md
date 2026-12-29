---
title: "Local executable for Composer"
date: 2017-01-11T08:11:40+01:00
lang: "en"
categories: ["php"]
---

Last month I learned this little trick for [Composer](https://getcomposer.org/). If you modify your `PATH` env variable in this way

```
export PATH="vendor/bin":$PATH
```

when you switch project it will automatically load the local executable for the dependency.
