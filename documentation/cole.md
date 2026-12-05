Name: Cole Risch
Project: StockPile
Github repo: https://github.com/channerlbok/Stock-Bot
deployed website: https://stockpile-lds9.onrender.com/

## 11-10-2026

    I made the frontend branch and added the ./frontend directory.I updated the gitignore to exclude the node_modules directory and then copied the contents of the HW3 exercise directory as an initial commit.  I also made the ./documentation directory and this journal file within.
    about 60 minutes

## 11-11-2026

    Updated the frontend branch with some basic updates regarding layout and simple refactoring to better reflect our desired end product. I refactored all the ```.js``` files into ```.ts``` and ```.tsx``` files and had to play around with the package.json versions for a while until I could get a successful ```npm install``.  Notably, I had to reduce the TypeScript version from ^7.0.2 to ^4 for it to be compatible with the react-scripts version.  I also had to add a lot of elements to the tsconfig.json in order to get the project to compile and ```npm start``` correctly.
    about 120 minutes

## 11-12-26

    Started adding some of the flavor text to the home page and fleshed out the user login page with a form.  Updated the log in link witha blank user picture.  Tried to play with the CSS file a bit to right justify the user long in link, but realized it was not being currently applied.  I will look into that later.
    about 120 minutes

## 11-16-26

    Did a pull request review for Jack's Branch.  Concerned that fetching it and pulling it to my current working project might have poisoned my local branch.  I guess I better get his pull request merged and then get mine merged ASAP so that I can bring my branch into sync with main.  implemented the CSS file by renaming it to main.module.css and importing it into the app and applying it on the correct element.  Might be a good Idea to make a nav.module.css and take all the inline css out of those elements and re-implement them there.  Also added a very basic readme.md with install and run instructions.  Created a UserData data type and made it a state varaible that can be passed around.  updated the Login link to show the user name if it is not ''.  Need to update the Login Page to set the userName and make a very basic "data" or "stocks" page that is only visible when the userName is not ''.  That is probably going to happen Wednesday.
    about 120 minutes

## 11-17-26

    Worked on passing the userState between the login page, the app, the account page and the stock page.  I may have made more problems than I fixed.  I am taking a break in order to have a snack and clear my head.
    about 120 minutes.
    I came back to this after dinner and managed to get the app to render, and navigate to, the Login page.  However, it appears that the userState does not get passed back correctly.  I think this is because the actual link that gets called is "/" in useNavigate which leads to index.tsx, not directly to app.tsx.  Which means I either need to implement another layer of State Passing, turn this into a Context, or rewrite this to not pass to individual links, but instead render all inside one app.  I am thinking rendering inside one app is the right way to go since it would be more secure and prevent direct access to elemnts of the applications from outside.  REgardless, this is demoralizing to find out one day before I am supposed to make a PR for the other teammates to review and then merge.  I am going to step away and let my mind clear again before making a final decision.  Maybe I will post this question to the groups as well.
    about 90 minutes.
    made a PR so taht the group could pitch in on whether or not this is the right direction to proceed in.  lines of code written at this point = 501

## 11-18-26

    made use of Channer's suggestions regarding context and specificaly the conext tag on teh Outlet element and got all the things working as desired.  Truly a momentous occasion.  Udpated the PR and messaged the team in discord.
    about 180 minutes.
    lines of code at 600

## 11-24-26

    Finished with Jack's PR.  Rebased back to current Main branch and made new branch in preparation for adding/updating the User functionality.  Fixed some spelling mistakes I noticed in the readme.md for the frontend.
    about 60 minutes.

## 11-26-26

    Copied Jack's DB files and refactored it for use with the Users. only partially completed before the turkey needed me.
    about 90 minutes.

## 11-29-26

    returned to the work, took a litlebit to remember where I was at and what I was doing.  Made some progress by adding the Create User page abd linking it to the login page appropriately.  Also added a Log Out button to the account page to aid in testing.  Struggled a bit with the fact that the URL type wouldn't allow relative URLs, which is just silly if you ask me.  Finally fixed that making use of the fact that this is being rendered browser side.  Otherwise I would have had to jerry-rig some sort of fixed URL, and that would have been bad.  Still getting "500: internal server errors" on the actual API call, but all the front end elements appear to be there and operating correctly at thsi time.  Will put in more work tomorrow on resolving the API errors before our team meeting.
    also need to remember to bring up these favicon errors with the group tomorrow
    Proxy error: Could not proxy request /api/user from localhost:3000 to http://localhost:3001/.
    See https://nodejs.org/api/errors.html#errors_common_system_errors for more information (ECONNREFUSED).
    about 180 minutes.

## 11-30-26

    worked on this a lot during work.  Technically that's 8 hours, but Im going to chop that down to 4 since I was also working on work work at the time.  Stumbled with URL resolution at first becuase I didnt' realize that there was a "dev proxy" setting set in the package.json.  Cuased a lot of confusion about how I was supposed to resolve URLs.  Also hit a *lot* of roadblocks wiwht the chained errors from the API, to the intermediate API, to displaying them in the REACT.  had to commit before the login page was ready, but I resumed after work and got the login page working.  I played with getting a delete button intot he Accounts page, but decided against it because I wanted it to pop up a passwrd window as a verification step and I didn't want to add the extra work to this PR.
    about 5 hours
    lines of cade at 1308

## 12-2-26

    merged my PR after letting it sit for a day.  Added the userdb test suite.  Wrestled with SQLite and node:test testing for a bit.  Updated the UserDB several times as a result of testing, because... that's what testing is FOR.
    about 3 hours
    lines of code at *more than 1000 so I have stopped tracking*
