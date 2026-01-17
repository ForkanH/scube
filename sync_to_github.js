const git = require('isomorphic-git');
const http = require('isomorphic-git/http/node');
const fs = require('fs');
const path = require('path');

const dir = 'g:/Vibe Coding/S Cube';
const url = 'https://github.com/ForkanH/scube.git';

async function pushToGithub() {
    try {
        console.log('Initializing repository...');
        await git.init({ fs, dir });

        console.log('Adding files...');
        // We'll use a glob-like approach or just add everything that's not gitignored
        // For simplicity with isomorphic-git, we can walk the directory
        const files = await walk(dir);
        for (const file of files) {
            const relativePath = path.relative(dir, file);
            if (relativePath.includes('.git') || relativePath.includes('node_modules')) continue;
            await git.add({ fs, dir, filepath: relativePath });
        }

        console.log('Committing...');
        await git.commit({
            fs,
            dir,
            author: { name: 'Antigravity', email: 'antigravity@google.com' },
            message: 'Initial sync to GitHub'
        });

        console.log('Adding remote...');
        await git.addRemote({ fs, dir, remote: 'origin', url });

        console.log('Pushing...');
        // Note: For public repos, push might work if there's no auth needed or if environment has creds
        // Usually requires auth. I'll attempt a push.
        await git.push({
            fs,
            http,
            dir,
            remote: 'origin',
            ref: 'main'
        });

        console.log('Successfully pushed to GitHub!');
    } catch (err) {
        console.error('Error during Git operations:', err);
    }
}

async function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    for (const file of list) {
        const fullPath = path.resolve(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat && stat.isDirectory()) {
            results = results.concat(await walk(fullPath));
        } else {
            results.push(fullPath);
        }
    }
    return results;
}

pushToGithub();
