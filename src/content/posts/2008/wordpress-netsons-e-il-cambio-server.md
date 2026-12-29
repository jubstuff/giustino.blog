---
title: "WordPress, Netsons e il cambio server"
date: 2008-11-22T00:12:22+02:00
lang: "it"
categories: ["italiano","pensieri"]
tags: ["blogging"]
---

Negli ultimi giorni Netsons ha avviato la migrazione di tutti gli account verso nuovi server, installando in tale occasione anche dei nuovi pannelli utente: Cpanel.  
Per accedere al nuovo pannello basta digitare l’indirizzo:

> http://nomeutente.netsons.org:2082

Che richiederà nome utente e password.  
La novità consiste nel fatto che Cpanel non riesce a gestire nomi utente più lunghi di otto caratteri, quindi se il nome utente era _cicciociccio_ adesso diventerà _ciccioci_. La password rimane invariata.  
Questo passaggio è tutto per il meglio, naturalmente, poichè i nuovi server sono molto più veloci dei precedenti, e il nuovo pannello, sebbene un po’ più complesso, permette di gestire al meglio tutti gli account Netsons.  
Un inconveniente accessorio a questa situazione è stato che nella copia dei nuovi database non sono stati ricreati i vecchi utenti del database: quindi i blog come questo, basati su wordpress, restituivano, invece dei nostri “sfavillanti” siti, un criptico

> Error establishing a database connection

Le operazioni che ho eseguito sono state le seguenti:

1. Accedere al cpanel: http://nomeutente.netsons.org:2082
2. Andare nella sezione “MySql Database”
3. Nella sezione “Add new users” inserire “db” (senza virgolette\*\*) come username, e la vecchia password nel campo password e cliccare su “Create User”
4. Dopo che la pagina si è ricaricata, in basso, nella sezione “Add user to database” aggiungere l’utente appena creato (che sarà del tipo nomeutente\_db) al database e assegnargli tutti i privilegi

Il tempo di ricaricare e dovrebbe funzionare di nuovo come al solito.

\*\*L’username viene scelta così perchè lo staff di netsons ha modificato tutti i file di configurazione di Cms e piattaforme di blog, inserendo al posto dell’username: nomeUtenteNetsons\_db
