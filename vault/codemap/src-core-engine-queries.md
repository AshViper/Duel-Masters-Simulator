---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/queries.ts（1412行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L33 **export** fn `sealForQueries`
- L37 fn `cached`
- L47 **export** fn `def`
- L68 fn `creatureIfMet`
- L79 fn `asTamaseed`
- L87 fn `withGodLinks`
- L108 **export** fn `godLinkKinds`
- L115 **export** fn `psychicBackDef`
- L127 fn `withSouls`
- L147 fn `withSurvivors`
- L161 **export** fn `forbiddenDef`
- L185 **export** fn `isIgnored`
- L193 **export** fn `battleCards`
- L199 **export** fn `battleAndFields`
- L204 **export** fn `canSummonFromZone`
- L213 **export** fn `zoneSummonSource`
- L231 fn `hyperDef`
- L248 **export** fn `hyperizeCandidates`
- L265 **export** fn `manaHasAllCivs`
- L270 fn `payCivs`
- L276 **export** fn `matchFilter`
- L287 fn `matchFilterImpl`
- L387 **export** fn `canTapAbility`
- L394 **export** fn `gearsOn`
- L399 **export** fn `matchFace`
- L421 **export** interface `ActiveStatic`
- L428 **export** fn `activeStatics`
- L432 fn `activeStaticsImpl`
- L453 **export** fn `abilitiesIgnored`
- L465 **export** fn `cardLabel`
- L482 **export** fn `shieldTriggerIgnored`
- L499 **export** fn `shieldTriggerLocked`
- L507 fn `ownerMatches`
- L511 fn `appliesToCreature`
- L521 fn `mergeKeywords`
- L535 **export** fn `keywords`
- L539 fn `keywordsImpl`
- L556 **export** fn `withoutAttackLocks`
- L562 **export** fn `ignoresAttackLocks`
- L566 **export** fn `power`
- L570 fn `powerImpl`
- L590 **export** fn `breakerCount`
- L608 fn `justDiving`
- L615 **export** fn `isUntargetable`
- L624 **export** fn `cannotBeAttacked`
- L630 **export** fn `oncePerTurnCostMods`
- L651 **export** fn `effectiveCost`
- L655 fn `effectiveCostImpl`
- L712 **export** fn `usesHyperEnergy`
- L720 **export** fn `sasageruCandidates`
- L732 **export** fn `minimalSacrifice`
- L747 **export** fn `playLimitReached`
- L762 **export** fn `isAura`
- L766 **export** fn `isCrossGear`
- L771 **export** fn `isGrCard`
- L776 **export** fn `canCross`
- L786 **export** fn `cannotLeaveNow`
- L796 **export** fn `cannotLose`
- L806 **export** fn `handProtected`
- L811 **export** fn `forcedAttackers`
- L816 **export** fn `entryBlocked`
- L827 **export** fn `useBlocked`
- L843 **export** fn `freeCross`
- L848 **export** fn `crossCost`
- L852 **export** fn `playRestriction`
- L882 **export** fn `isSummoningSick`
- L891 **export** fn `canAttackWith`
- L895 fn `canAttackWithImpl`
- L909 **export** fn `attackTargets`
- L913 fn `attackTargetsImpl`
- L949 **export** fn `blockersFor`
- L974 **export** fn `targetCandidates`
- L1001 **export** fn `countQuantity`
- L1019 **export** fn `evalCondition`
- L1158 fn `simpleSpec`
- L1163 **export** fn `multiEvolveSpec`
- L1168 **export** fn `evolveSourceCandidates`
- L1181 **export** fn `validEvolveSources`
- L1191 **export** fn `defaultEvolveSources`
- L1204 **export** fn `evolutionBases`
- L1220 fn `matchesEvolvesFrom`
- L1229 **export** fn `canBeEvolutionSource`
- L1242 **export** fn `choosePayment`
- L1249 **export** fn `untappedPaySources`
- L1257 **export** fn `payMana`
- L1282 fn `assignCivs`
- L1300 **export** fn `altCost`
- L1315 **export** fn `altPayment`
- L1320 **export** fn `altUsable`
- L1334 **export** fn `canPlayAlt`
- L1342 **export** fn `fushigiCandidates`
- L1346 **export** fn `canPlay`
- L1350 fn `canPlayImpl`
- L1370 **export** fn `untappedManaCount`
- L1374 **export** fn `isIdle`
- L1378 **export** fn `instancesIn`
- L1383 **export** fn `attackSwapCandidates`
- L1408 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1021 · and:1023 · or:1025 · compare:1027 · attackedThisTurn:1032 · selfIsEvolution:1034 · summonedThisTurn:1040 · castThisTurn:1042 · turnTally:1044 · chosenDistinctNames:1054 · didNot:1058 · enteredFreeThisTurn:1060 · nthAttackThisTurn:1062 · enteredNamedThisTurn:1064 · firstAttackThisTurn:1066 · crossed:1068 · entry:1072 · godLinked:1081 · shieldForce:1083 · selfPower:1087 · selfAttacking:1092 · civsInBattle:1094 · gearAttached:1106 · selfTapped:1110 · wonBattleThisTurn:1112 · selfEnteredThisTurn:1114 · attackedWithPower:1116 · subjectEnteredFree:1120 · enteredThisTurn:1122 · underCount:1126 · opponentTurn:1128 · inExtraTurn:1130 · shieldsBrokenThisTurn:1132 · playedFreeThisTurn:1134 · enteredByRevolution:1138 · usedThisTurn:1140 · chosenMatches:1142 · firstTapThisTurn:1146

