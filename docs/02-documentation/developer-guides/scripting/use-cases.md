---
description: Practical scripting examples for validation, security and computed fields.
---

# Scripting Use Cases

## Write the Context to a Field

If you want to understand your data structure and the context object, you can just write it to a string field.

```javascript
ctx.data.debug.iv = JSON.stringify(ctx, null, 2);
// Tell Squidex that the content should be replaced.
replace(); 
```

## Do Not Return Sensitive Information When Queried by a Client

```javascript
if (ctx.user.isClient) { // ctx contains all context information
    ctx.data.password.iv = '********';
    // Tell Squidex that the content should be replaced.
    replace(); 
}
```

## Do Not Allow the Client to Set Fields

```javascript
if (ctx.user.isClient && ctx.data.password.iv) {
    // Tell Squidex to return a 403 (Forbidden)
    disallow();
}
```

## Ensure that Two Fields Have the Same Value

```javascript
if (ctx.data.password.iv !== ctx.data.passwordConfirm.iv) {
    // Tell Squidex to return a 400 (Bad Request)
    reject('Passwords must be the same');
}
```

## Ensure that Only a Specific User can Publish Content

```javascript
if (ctx.operation === 'Published' && ctx.user.email !== 'content@master.com') {
    // Reject the call if the publisher has another email address.
    reject('You are not allowed to publish the content');
}
```

## Compute Field From Other Values

Store in a separate field if another field has a valid value:

```javascript
ctx.data.hasPassword = { iv: !!ctx.data.password.iv };
// Tell Squidex that the content should be replaced.
replace();
```

Calculate the slug for a content title automatically:

```javascript
ctx.data.slug.iv = slugify(ctx.data.title.iv);
// Tell Squidex that the content should be replaced.
replace();
```

Calculate the number of words in a Markdown field:

```javascript
ctx.data.wordCount.iv = wordCount(markdown2Text(ctx.data.text.iv));
// Tell Squidex that the content should be replaced.
replace();
```

Calculate the number of characters in a HTML field:

```javascript
ctx.data.characterCount.iv = characterCount(html2Text(ctx.data.html.iv));
// Tell Squidex that the content should be replaced.
replace();
```

## Set a Default Value When Content is Created

Use `ctx.operation` to run logic only on the first save, for example to stamp a default status or the
creating user:

```javascript
if (ctx.operation === 'Create') {
    ctx.data.status = { iv: 'Draft' };
    // Tell Squidex that the content should be replaced.
    replace();
}
```

## Prevent Deletion of Protected Content

The delete script runs before an item is removed. Call `disallow()` to block it — useful for content
that must not be deleted while a flag is set:

```javascript
if (ctx.data.isLocked && ctx.data.isLocked.iv === true) {
    // Tell Squidex to return a 403 (Forbidden) and keep the item.
    disallow('This item is locked and cannot be deleted.');
}
```

## Enrich Your Content with Data from External Services

You can use the `getJSON` function to enrich the content with data from external services. This example is a little bit more complicated than the other examples above, but let's jump into the code first:

```javascript
var url = 'https://jsonplaceholder.typicode.com/todos/1';

var headers = {
    ApiKey: 'secret'
};

getJSON(url, function(result) {
    ctx.data.title.iv = result.title;
    // Tell Squidex that the content should be replaced.
    replace();
}, headers);

// I am done
```

When you make an asynchronous call to another service or content, the script engine cannot stop the script automatically. Therefore, it is very important to finish the script with a call to `replace()`, even if you do not make a change to the content data.

## Advanced Use Case with Modern ECMAScript

Using async/await with an Immediately Invoked Function Expression (IIFE) eliminates the complexity of callback-based patterns and enables clean asynchronous code. This approach is ideal for handling multiple external service calls or avoiding callback hell.

```javascript
const data = ctx.data;
const url = 'https://jsonplaceholder.typicode.com/todos/1';

function todoRequest(url) {
    return new Promise((resolve, reject) => {
        getJSON(url, (result) => {
            result.id === 1 ? resolve(result) : reject(new Error('failure'));
        });
    });
}

(async () => {
    try {
        const todo = await todoRequest(url);
        data.title.iv = todo.title;

        // Tell Squidex that the content should be replaced.
        replace();
    } catch(ex) {
        reject(ex.message);
    }
})()
```
