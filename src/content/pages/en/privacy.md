---
title: "Privacy policy"
excerpt:
draft: false
---

Effective from **2 January 2027**. It replaces the policy of 29 June 2018.

### 1. In short

- Your mail, calendars, contacts and files travel between your device and your provider. They never pass through our servers.
- We run one service for the app: a push server that wakes your device when something new arrives. It works in memory, so that there is nothing to track you by.
- The one thing it stores is a small record for Gmail, with a hash of your address and never the address itself.
- No ads, no analytics, no profiles. We sell nothing about you.

### 2. The push server

When something new arrives, your provider sends a short message to our push server. The server passes it to your device through Apple or Google. It runs on Amazon Web Services in Frankfurt, Germany.

**It works in memory.** A message is passed on and forgotten. If Apple or Google does not answer, the message waits in memory for some minutes and is then dropped. It is never saved to a database or written to a log. The logs hold no email address, no device address and no content.

What it sees and what it stores depends on your account:

- **JMAP: nothing is stored.** Your device makes the encryption keys, and the private key never leaves it. Your mail server encrypts each message, and our push server cannot decrypt it.
- **Outlook: nothing is stored.** Microsoft's message says which item changed, without its content.
- **Gmail: one record is stored.** Google's message holds your email address and a change number, without any mail.

**Gmail, the only exception.** Google's message names an email address and not a device. The only way to find your device is to look it up, so we keep one record in Amazon DynamoDB:

- a SHA-256 hash of your email address;
- the address that Apple or Google gave your device for notifications;
- a random number that stands for your account in the app.

The record expires 7 days after the app last renewed it, and Amazon then deletes it. With JMAP and Outlook your provider tells us the device with each message, so we have nothing to keep.

We count how many messages were sent and how many failed, never whose they were. If the push server itself crashes, a copy of its memory may stay on that server so that we can find the fault. At most two such copies are kept.

### 3. On your device

- Mail, calendars, contacts and opened files are kept in the app's database, so that it works offline.
- Passwords and sign-in tokens are kept in the Keychain on iPhone and iPad, and encrypted with a key from the Android Keystore on Android. They go only to your provider.
- Remove an account and its data is removed from the device. Delete the app and all of it is.
- The app asks for contacts, calendars, photos, the camera, notifications or the local network only when a feature needs them. None of it is sent to us.

### 4. What else leaves your device

- **Adding an account.** To find the settings of your mail server, the app can ask Mozilla's public directory about your email domain. It sends the domain alone, never your address. Mozilla sees your IP address.
- **Sender photos.** The app can ask Gravatar for a picture, with a hash of the sender's address, and look for a company's logo on its website. They see your IP address. This is on at first; turn it off in Settings > Advanced.
- **Pictures inside a mail** load from the sender's server, which then learns that you opened the mail, when, and from which IP address. This is on at first; choose to be asked in Settings > Advanced > Show Remote Images.
- **Crash reports on Android.** The app from Google Play sends them to [Firebase Crashlytics](https://firebase.google.com/support/privacy): the place in the code, the device model, the versions and an identifier of the installation.
- **Crash reports on iPhone and iPad** come to us only from Apple, and only if you share them with developers in the system settings.
- **This website** has no analytics. It is hosted on GitHub Pages, which sees its visitors' IP addresses.

### 5. Google and Microsoft accounts

The app uses this data only to show it to you and to make the changes you ask for. Nobody at Mailtemi reads it, and it is not used for advertising.

Our App's use of information received from Google APIs will adhere to [Google API User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use Requirements.

### 6. Your rights

The only record we hold goes away without asking us: turn off notifications or remove the Gmail account from the app, and it expires within 7 days. EU law also gives you the right to access, correct or delete your data, and to complain to a data protection authority.

### 7. Who we are

Mailtemi EOOD, Sofia, Mladost 2, bl. 281, entr. 3, ap. 4, Bulgaria. When this policy changes, the new text and its date appear here.
