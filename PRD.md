# Heritage Learning Hub | Phase 1 product requirements

## Problem and audience

Students need a connected route from trustworthy cultural material to self-assessment. Teachers need printable activities and a way to suggest improvements. Administrators need control over publication and permissions. The initial English collection focuses on India. The intended outcome is greater access to accurate heritage education beyond the classroom.

## Scope and acceptance criteria

| Priority | User story | Evidence of acceptance |
|---|---|---|
|Required|A visitor explores the library.|Search, state and category filters combine. Selecting a result opens its title, location, period, illustration, context, learning objective and activity. Empty searches show guidance.|
|Required|A student registers, signs in and signs out.|Registration defaults to student. The session lasts up to a day. Signing out prevents further protected requests.|
|Required|A learner studies independently.|A lesson links to its institutional reference and optional external film. Signed-in learners can download a printable PDF.|
|Required|A learner checks understanding.|Thirty collection lessons offer three two-option questions with answer review. Editors can build quizzes of one to ten questions. Retakes keep the best score. Reading, unstarted and attempted states survive refresh.|
|Required|A teacher prepares a class.|Teachers access lesson activities, print sheets and submit new lessons or revisions. The existing lesson stays visible until approval.|
|Required|An administrator moderates content.|Review shows pending fields, author and answer. Approval publishes and rejection discards. Deleting a lesson requires confirmation and removes related progress and drafts.|
|Required|An administrator manages access and categories.|Admins can promote or demote other accounts, add categories and remove unused ones. Students cannot publish through the API.|
|Supporting|Learners flag mistakes.|A usefulness rating from 1 to 5 and optional accuracy comment are saved per learner and lesson. Admins see student feedback.|

## Data and editorial rules

Users store a name, unique normalized email, salted password hash and role. Sessions map random tokens to users with expiry. Lessons hold JSON content. Drafts identify an author and optional publication target. A progress record belongs to one account and lesson. Categories store unique names. Versions track initial seeding. Best scores are retained for the same quiz length. Changing the length starts a new best score on the next attempt. Publish a new lesson if the assessment changes substantially.

Use authentic sources and paraphrase. Check all claims, media permissions, spelling, quiz answers and source links before approval. Never seed invented learners, reviews or results. Decorative artwork is original and interpretive. Film links go to UNESCO. Listing years describe recognition, not the origin of a practice.

| Lesson | Reference | Classroom skill |
|---|---|---|
|Taj Mahal|[UNESCO World Heritage Centre](https://whc.unesco.org/en/list/252/)|Identify symmetry and distinguish completion dates|
|Garba|[UNESCO](https://ich.unesco.org/en/RL/garba-of-gujarat-01962) · [Film](https://ich.unesco.org/en/video/66636)|Explain learning through observation|
|Durga Puja|[UNESCO](https://ich.unesco.org/en/RL/durga-puja-in-kolkata-00703) · [Film](https://ich.unesco.org/en/video/59196)|Describe changes to public space|
|Kutiyattam|[UNESCO](https://ich.unesco.org/en/RL/kutiyattam-sanskrit-theatre-00010) · [Film](https://ich.unesco.org/en/video/41572)|Interpret gestures|
| Hampi | [UNESCO](https://whc.unesco.org/en/list/241/) | Interpret water systems |
| Konark Sun Temple | [UNESCO](https://whc.unesco.org/en/list/246/) | Recognise symbolism |
| Sanchi | [UNESCO](https://whc.unesco.org/en/list/524/) | Compare Buddhist structures |
| Qutb Minar | [UNESCO](https://whc.unesco.org/en/list/233/) | Identify parts of a complex |

- [Ajanta Caves](https://whc.unesco.org/en/list/242/) — Art form • Compare phases of cave art
- [Ellora Caves](https://whc.unesco.org/en/list/243/) — Monument • Explain rock-cut construction
- [Elephanta Caves](https://whc.unesco.org/en/list/244/) — Art form • Recognise relief sculpture
- [Agra Fort](https://whc.unesco.org/en/list/251/) — Monument • Distinguish a fortress from a palace
- [Fatehpur Sikri](https://whc.unesco.org/en/list/255/) — Historic city • Compare construction and occupation
- [Mahabalipuram](https://whc.unesco.org/en/list/249/) — Monument • Identify architectural forms
- [Great Living Chola Temples](https://whc.unesco.org/en/list/250/) — Monument • Study a group of related buildings
- [Khajuraho](https://whc.unesco.org/en/list/240/) — Monument • Find diversity within a monument group
- [Red Fort](https://whc.unesco.org/en/list/231/) — Monument • Connect a capital with its palace
- [Humayun’s Tomb](https://whc.unesco.org/en/list/232/) — Monument • Trace a design influence
- [Churches of Old Goa](https://whc.unesco.org/en/list/234/) — Monument • Trace the movement of artistic styles
- [Rani-ki-Vav](https://whc.unesco.org/en/list/922/) — Monument • Explain how a memorial stores water
- [Jantar Mantar](https://whc.unesco.org/en/list/1338/) — Science • Explain observation with fixed instruments
- [Champaner-Pavagadh](https://whc.unesco.org/en/list/1101/) — Historic city • Read layers of settlement
- [Dholavira](https://whc.unesco.org/en/list/1645/) — Historic city • Reconstruct a settlement from remains
- [Nalanda Mahavihara](https://whc.unesco.org/en/list/1502/) — Historic site • Identify a place of learning
- [Darjeeling Himalayan Railway](https://whc.unesco.org/en/list/944/) — Science • Explore engineering on slopes
- [Kaziranga National Park](https://whc.unesco.org/en/list/337/) — Nature • Connect conservation with habitat
- [Manas Wildlife Sanctuary](https://whc.unesco.org/en/list/338/) — Nature • Recognise changes along a slope
- [Keoladeo National Park](https://whc.unesco.org/en/list/340/) — Nature • Follow seasonal migration
- [Valley of Flowers](https://whc.unesco.org/en/list/335/) — Nature • Understand alpine biodiversity
- [Sundarbans National Park](https://whc.unesco.org/en/list/452/) — Nature • Explain a shared delta ecosystem

See PHOTOS.md for image credits. These are suggested learning objectives. Confirm the grade, board and textbook chapter with the mentor before claiming formal alignment.

## Measures and release gates

The admin view counts distinct students with activity over the last 30 days. Engagement divides students who opened a lesson by registered students. Completion divides attempted student-lesson pairs by viewed pairs. Satisfaction uses the mean of latest student usefulness ratings as a proxy. Review written accuracy comments individually. Empty denominators display a dash.

Target a page load below three seconds on representative devices. Test keyboard navigation, phone, tablet and desktop layouts, deployment restarts, database recovery and unauthorized requests. Use HTTPS in production. Confirm availability with monitoring. For larger cohorts paginate catalogue and admin queries, aggregate reports in SQL and share rate limits across instances. Run a load test before scaling. Hosting reliability, school curriculum approval and production security review are outstanding.

## Delivery and exclusions

Deliver source, student and staff screens, product requirements, wireframes and a tested live link. The latter is generated during deployment. English web access is the first release. Native apps, live classes, AR/VR, AI personalization, multilingual publishing, open community submissions and automated government database integration are deferred.
