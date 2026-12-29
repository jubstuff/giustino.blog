---
title: "Have you ever heard of concurrent operations?"
date: 2017-02-28T15:50:21+01:00
lang: "en"
categories: ["coding-horror"]
tags: ["last-id","php","registrazione"]
---

While reading some code in a legacy codebase: this should fetch the _last_ user

```
$user = Userlib::createnew_user('0', $_POST["str_Username"], $_POST["str_Password"], 
  # neverending params list);

$user_id = Userlib::list_user(" 1=1 ORDER BY id_user DESC LIMIT 1 "); # OMG
```
