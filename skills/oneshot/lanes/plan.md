# Plan

No code is written in this workflow. It ends at a plan the user approves or another thread
builds.

1. **Ground.** Run `brainstorm` on the task and take its recommended options for every
   decision off the stop list.
2. **Split.** One pull request per repository, per independent release, and per stage another
   stage waits on. Stages that share files or ports stay in one stage.
3. **Write it.** Run `spec`. Each stage names its requirements, its done-when evidence, its
   worst cases, and what it must not change, so whoever builds it can run this skill on it.
4. **Read it cold.** Give the plan's path, and nothing else, to a fresh `Task` subagent with the
   question: where would you have to guess to build this, stage by stage? Close each gap in
   the plan.
5. **Report.** What is planned, what was decided, what waits on the user, and the stage to
   build first. When the work belongs to an Oner task, attach the plan there per
   `issue-tracker`. Do not claim anything is built.
