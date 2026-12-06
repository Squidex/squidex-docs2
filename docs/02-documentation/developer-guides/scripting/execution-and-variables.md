---
description: The scripting sandbox, the ctx variables available to scripts, and the built-in methods.
---

# Execution and Variables

The scripts are executed in a Sandbox. You do not have access to the file system and only to allowed functions. The latest ECMAScript 2024 (ES15) JavaScript syntax is implemented, which means you can use lambda expressions, Promises, or classes. For more details on supported features, refer to the [Jint ECMAScript Compatibility](https://github.com/sebastienros/jint/tree/v4.1.0?tab=readme-ov-file#supported-features)

## Variables

All variables are accessible over the `ctx` (Context) variable.

The following fields can be used for all scripts:

```javascript
var ctx = {
    // The ID of the current app.
    appId: string,
    
    // The name of the current app.
    appName: string,
    
    // The name of the operation, as it is also used in the UI.
    // 
    // For assets:
    //  * Query
    //  * PrepareQuery    Once for all assets
    //  * Update
    //  * Delete
    //  * Move
    //
    // For content
    //  * Query
    //  * PrepareQuery    Once for all contents
    //  * Create
    //  * Update
    //  * Delete
    //  * Change
    //  * Published
    //  * Unpublished
    operation: string,
    
    user: {
        // The ID of the user or the name of the client,
        // if the update or query is invoked from a client.
        id: string,
        
        // The email address of the user, 
        // if the user is not a client.
        email: string,
        
        // True, if the current user is a client, false otherwise.
        isClient: boolean,
        
        // Each user has a list of claims.
        // Claim are just key-value-pairs. 
        // Such a claim could be ... 
        // * The display name of the user or
        // * The link to the profile picture.
        // 
        // Most of them are not interesting for scripting,
        // but you can also go to your profile and
        // add custom properties as claims to your account 
        // and use them in the scripts or rules.
        claims: {
            key: string
        },
    }
}
```

### Content Script Variables

The following fields can be used for content scripts:

```javascript
var ctx = {
    ... ALL FROM ABOVE,
    
    // The ID of the content item.
    contentId: string,
    
    // The data for the content item.
    data: {
        field: {
            iv: any,
        },
        localizedField: {
            en: any,
            de: any,
        }
    },
    
    // The old data of the content item for 'Update' scripts.
    dataOld: {
        field: {
            iv: any,
        },
        localizedField: {
            en: any,
            de: any,
        }
    },
    
    // Same as dataOld,
    oldData: ...
    
    // The status of the content.
    status: string,
    
    // The old status of the content item.
    // For 'Change' scripts only.
    statusOld: string,
    
    // True when the content should be deleted permanently.
    // For 'Delete' scripts only.
    permanent: boolean,
}
```

### Asset Script Variables

The following fields can be used for Asset scripts:

```javascript
var ctx = {
    ... ALL FROM ABOVE,
    
    // The ID of the asset.
    assetId: string,
    
    // The asset.
    asset: {
        // The SHA256 hash of the file. Can be null for old files.
        fileHash: string,
        
        // The file name of the asset, e.g. 'My File.png'
        fileName: string,
        
        // The size of the file in bytes.
        fileSize: nummber,
        
        // The URL slug of the asset, e.g. 'my-file.png'
        fileSlug: string;
        
        // True, when the asset is not public.
        isProtected: boolean,
        
        // The asset metadata.
        metadata: {
            // Example for images:
            pixelWidth: number,
            pixelHeight: number,
            
            // In general:
            key: string,
        },
        
        // The content type, e.g. 'image/png'.
        mimeType: string,
        
        // The ID of the folder.
        parentId: string,
        
        // All parent folders from the root to the current folder.
        parentPath: [{
            id: string,
            folderName: string,
        }],
        
        // True when the asset should be deleted permanently.
        // For delete operations only. 
        permanent: boolean,
        
        // The tags assigned to the asset.
        tags: [
            string,
            string
        ]
    },
};

// Contains new values, when something has been changed.
var command = {
    // SEE: ctx.asset.    
};
```

## Methods

### Control Methods

These methods are used to make changes to the content item or to reject changes.

```javascript
/**
 * - Content scripts only.
 * - Tells Squidex that you have made modifications to the ctx.data object.
 * - This change should be applied to the content.
 */
function replace() {}

/**
 * - Tells Squidex that this operation is not allowed.
 * - A 403 (Forbidden) status code should be returned.
 * - The user will see an alert in the Management UI.
 */
function disallow() {}

/**
 * - Tells Squidex that this operation is not valid.
 * - A 400 (BadRequest) status code should be returned.
 * - The user will see an alert in the Management UI.
 */
function reject(reason) {}

/**
 * - Tells Squidex that the script should complete successfully.
 */
function complete() {}
```

### Helper Methods

Squidex provides a set of general helper functions for scripting and rule formatting.

[Scripting helper methods](scripting-helper-methods.md)

In addition to that, there are also methods that are only available for scripting.

```javascript
/**
 * - Makes a request to the defined URL.
 * - If the request succeeds with a HTTP response status code (2XX) and a valid JSON response is returned
 *   the callback is invoked and the JSON response is passed to the callback as a JSON object.
 * - The script fails otherwise.
 * - You can also pass in an object with headers.
 * - If ignoreError is true, non-2XX responses return an object with the schema instead of throwing.
 *   { statusCode: number, headers: { [key: string]: string }, body: string }
 */
function getJSON(url, callback, headers?, ignoreError?) {}
function postJSON(url, body, callback, headers?, ignoreError?) {}
function putJSON(url, body, callback, headers?, ignoreError?) {}
function patchJSON(url, body, callback, headers?, ignoreError?) {}
function deleteJSON(url, callback, headers?, ignoreError?) {}

/**
 * - Queries the content items with the specified IDs.
 * - Invokes the callback with the resulting content items when the request has been completed.
 * - If the current user does not have permissions to read the content items, the callback is invoked with an empty array.
 */
function getReferences(ids, callback) {}

/**
 * - Queries the content item with the specified ID.
 * - Invokes the callback with an array that includes the resulting content item when the request has been completed.
 * - If the current user does not have permissions to read the content item, the callback is invoked with an empty array.
 */
function getReference(id, callback) {}

/**
 * - Queries the assets with the specified IDs.
 * - Invokes the callback with the resulting assets when the request has been completed.
 * - If the current user does not have permissions to read assets, the script will fail.
 */
function getAssets(ids, callback) {}

/**
 * - Queries the asset with the specified ID.
 * - Invokes the callback with an array that includes the resolved asset when the request has been completed.
 * - If the current user does not have permissions to read assets, the script will fail.
 */
function getAsset(id, callback) {}

/**
 * - Queries the asset with the specified ID.
 * - Invokes the callback with a single asset when the request has been completed.
 * - If the current user does not have permissions to read assets, the script will fail.
 */
function getAssetV2(id, callback) {}

/**
 * - Takes the specified asset and computes the text.
 * - The asset can not be larger than 4 MB, otherwise an error is returned.
 */
function getAssetText(asset, callback) {}

/**
 * - Takes the specified asset and computes the blur hash.
 * - Read more: https://blurha.sh/
 */
function getAssetBlurHash(asset, callback) {}

/**
 * - Translates a given text to the target language.
 * - Invokes the callback with the translated text when completed.
 * - The source language is usually detected automatically, but can be passed in and usually provides better results.
 */
function translate(text, targetLanguage, callback, sourceLanguage?) {}

/**
 * - Generates content described by the prompt using OpenAI or other services.
 * - Invokes the callback with the generated text.
 */
function generate(prompt, callback) {}
```

### Logging

Scripts can write to a `console` object, just like in a browser. This is the main tool for debugging a
script.

```javascript
console.log(value);
console.info(value);
console.warn(value);
console.error(value);
console.debug(value);
```

Each method accepts one or more values; objects are serialized to JSON. The output is written to the
script log of the App, so you can inspect it after a script has run. When used in a **rule flow**, the
output is also captured per flow step, which makes it easy to see what a step produced.

## Restrictions

There are some existing restrictions:

1. You cannot include external libraries.
2. You cannot make calls to external services, except `getJSON`.
3. Scripts will timeout after 200ms of CPU execution.
4. Scripts will timeout after 5 seconds of total execution, e.g. waiting for external services with `getJSON`.
