# Plan

No code is written in this workflow. It ends at a plan the user approves or another session
builds.

1. **Ground.** Run `brainstorm` on the task and take its recommended options for every
   decision off the stop list.
2. **Split.** One pull request per repository, per independent release, and per stage another
   stage waits on. Stages that share files or ports stay in one stage. For each stage say who builds
   it by **Split or stay** in [oneshot](../SKILL.md): this session, subagents because the stages
   together do not fit in its context, or a separate session because the stage is a job of its own.
   Mark which of those need none of each other's results, and write down what they share.
3. **Write it.** Run `spec`. Each stage names its requirements, its done-when evidence, its
   worst cases, and what it must not change, so whoever builds it can run this skill on it.
4. **Read it cold.** Give the plan's path, and nothing else, to a fresh subagent with the
   question: where would you have to guess to build this, stage by stage? Close each gap in
   the plan.
5. **Report.** What is planned, what was decided, what waits on the user, the stage to build first,
   and any that go to separate sessions. When the work belongs to a tracked task, attach the plan
   there per `issue-tracker`. Do not claim anything is built.
