# Master dependency map
Planning dependencies describe required capabilities, not entire completed modules. Foundation and runtime first; content + storage; then math/evidence/rewards. Accessibility/security policies apply from day one even when connected modules deferred. Event contracts break potential cycles (runtime emits evidence/completion without importing intelligence or progression). Teacher authoring builds on stable runtime and schemas; institutional capabilities before connected pilot. No cloud prerequisites for POC. Module graph in `MODULE_INDEX.json` is an initial DAG; refine when source exists. Actual import graph governs ZIP dependency closure.

```mermaid
graph TD
  CORE_01 ["CORE-01 Platform Foundation and Shared UI"]
  CORE_03 ["CORE-03 Activity and Interaction Runtime"]
  CORE_04 ["CORE-04 Content Packages and Configuration"]
  CORE_05 ["CORE-05 Profiles, Persistence and Offline Sync"]
  CORE_08 ["CORE-08 Security, Identity and Authorization"]
  CORE_09 ["CORE-09 Accessibility, Localization, Performance and Operations"]
  LEARN_01 ["LEARN-01 Curriculum and Standards Framework"]
  LEARN_02 ["LEARN-02 Learning Intelligence and Analytics"]
  ACAD_01 ["ACAD-01 Mathematics"]
  ACAD_02 ["ACAD-02 English and Literacy"]
  ACAD_03 ["ACAD-03 Science"]
  ACAD_04 ["ACAD-04 History and Social Studies"]
  ACAD_05 ["ACAD-05 Geography"]
  ACAD_06 ["ACAD-06 Critical Thinking and Logic"]
  ACAD_07 ["ACAD-07 Computer Science"]
  ACAD_08 ["ACAD-08 Financial Literacy"]
  ACAD_09 ["ACAD-09 Interpersonal Skills"]
  ACAD_10 ["ACAD-10 Catholic Education"]
  ACAD_11 ["ACAD-11 Digital and Media Literacy"]
  ACAD_12 ["ACAD-12 Engineering and Design"]
  ACAD_13 ["ACAD-13 Philosophy and Ethics"]
  ACAD_14 ["ACAD-14 Practical Life Skills"]
  ACAD_15 ["ACAD-15 Career Readiness"]
  BRAIN_01 ["BRAIN-01 Brain Gymnasium"]
  DISC_01 ["DISC-01 Discovery Workshop"]
  EXAM_01 ["EXAM-01 Exam Academy"]
  PROG_01 ["PROG-01 Personal Adventures and Virtual Economy"]
  EDU_01 ["EDU-01 Parent Center"]
  EDU_02 ["EDU-02 Educator Center"]
  EDU_03 ["EDU-03 Teacher Builder"]
  EDU_04 ["EDU-04 Curriculum Studio"]
  EDU_05 ["EDU-05 Educator Library"]
  INST_01 ["INST-01 Institutional Services, Licensing and Interoperability"]
  CORE_01 --> CORE_03
  CORE_01 --> CORE_04
  CORE_03 --> CORE_04
  CORE_01 --> CORE_05
  CORE_01 --> CORE_08
  CORE_05 --> CORE_08
  CORE_01 --> CORE_09
  CORE_04 --> LEARN_01
  CORE_03 --> LEARN_02
  CORE_04 --> LEARN_02
  CORE_05 --> LEARN_02
  LEARN_01 --> LEARN_02
  CORE_03 --> ACAD_01
  CORE_04 --> ACAD_01
  LEARN_01 --> ACAD_01
  CORE_03 --> ACAD_02
  CORE_04 --> ACAD_02
  LEARN_01 --> ACAD_02
  CORE_03 --> ACAD_03
  CORE_04 --> ACAD_03
  LEARN_01 --> ACAD_03
  CORE_03 --> ACAD_04
  CORE_04 --> ACAD_04
  LEARN_01 --> ACAD_04
  CORE_03 --> ACAD_05
  CORE_04 --> ACAD_05
  LEARN_01 --> ACAD_05
  CORE_03 --> ACAD_06
  CORE_04 --> ACAD_06
  LEARN_01 --> ACAD_06
  CORE_03 --> ACAD_07
  CORE_04 --> ACAD_07
  LEARN_01 --> ACAD_07
  CORE_03 --> ACAD_08
  CORE_04 --> ACAD_08
  LEARN_01 --> ACAD_08
  CORE_03 --> ACAD_09
  CORE_04 --> ACAD_09
  LEARN_01 --> ACAD_09
  CORE_03 --> ACAD_10
  CORE_04 --> ACAD_10
  LEARN_01 --> ACAD_10
  CORE_03 --> ACAD_11
  CORE_04 --> ACAD_11
  LEARN_01 --> ACAD_11
  CORE_03 --> ACAD_12
  CORE_04 --> ACAD_12
  LEARN_01 --> ACAD_12
  CORE_03 --> ACAD_13
  CORE_04 --> ACAD_13
  LEARN_01 --> ACAD_13
  CORE_03 --> ACAD_14
  CORE_04 --> ACAD_14
  LEARN_01 --> ACAD_14
  CORE_03 --> ACAD_15
  CORE_04 --> ACAD_15
  LEARN_01 --> ACAD_15
  CORE_03 --> BRAIN_01
  CORE_04 --> BRAIN_01
  CORE_05 --> BRAIN_01
  CORE_03 --> DISC_01
  CORE_04 --> DISC_01
  LEARN_01 --> DISC_01
  CORE_03 --> EXAM_01
  CORE_04 --> EXAM_01
  LEARN_02 --> EXAM_01
  CORE_03 --> PROG_01
  CORE_05 --> PROG_01
  CORE_05 --> EDU_01
  LEARN_02 --> EDU_01
  CORE_05 --> EDU_02
  CORE_08 --> EDU_02
  LEARN_02 --> EDU_02
  CORE_03 --> EDU_03
  CORE_04 --> EDU_03
  CORE_08 --> EDU_03
  CORE_04 --> EDU_04
  LEARN_01 --> EDU_04
  EDU_03 --> EDU_05
  CORE_08 --> EDU_05
  CORE_05 --> INST_01
  CORE_08 --> INST_01
```

If a new dependency introduces a cycle, examine ownership, contracts or extraction of shared pure model; do not introduce a speculative service. Map actual affected consumers in each WU.
