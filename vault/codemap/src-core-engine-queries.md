---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/queries.ts（1442行）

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
- L204 **export** fn `castleShields`
- L208 **export** fn `isCastleDef`
- L213 **export** fn `canSummonFromZone`
- L222 **export** fn `zoneSummonSource`
- L240 fn `hyperDef`
- L257 **export** fn `hyperizeCandidates`
- L274 **export** fn `manaHasAllCivs`
- L282 fn `payCivs`
- L288 **export** fn `matchFilter`
- L299 fn `matchFilterImpl`
- L401 **export** fn `canTapAbility`
- L408 **export** fn `gearsOn`
- L413 **export** fn `matchFace`
- L435 **export** interface `ActiveStatic`
- L442 **export** fn `activeStatics`
- L446 fn `activeStaticsImpl`
- L467 **export** fn `abilitiesIgnored`
- L483 fn `namedIgnored`
- L492 **export** fn `cardLabel`
- L509 **export** fn `shieldTriggerIgnored`
- L526 **export** fn `shieldTriggerLocked`
- L534 fn `ownerMatches`
- L538 fn `appliesToCreature`
- L548 fn `mergeKeywords`
- L562 **export** fn `keywords`
- L566 fn `keywordsImpl`
- L583 **export** fn `withoutAttackLocks`
- L589 **export** fn `ignoresAttackLocks`
- L593 **export** fn `power`
- L597 fn `powerImpl`
- L617 **export** fn `breakerCount`
- L635 fn `justDiving`
- L642 **export** fn `isUntargetable`
- L651 **export** fn `cannotBeAttacked`
- L657 **export** fn `oncePerTurnCostMods`
- L678 **export** fn `effectiveCost`
- L682 fn `effectiveCostImpl`
- L739 **export** fn `usesHyperEnergy`
- L747 **export** fn `sasageruCandidates`
- L759 **export** fn `minimalSacrifice`
- L774 **export** fn `playLimitReached`
- L789 **export** fn `isAura`
- L793 **export** fn `isCrossGear`
- L798 **export** fn `isGrCard`
- L803 **export** fn `canCross`
- L813 **export** fn `cannotLeaveNow`
- L823 **export** fn `cannotLose`
- L833 **export** fn `handProtected`
- L838 **export** fn `forcedAttackers`
- L843 **export** fn `entryBlocked`
- L854 **export** fn `useBlocked`
- L870 **export** fn `freeCross`
- L875 **export** fn `crossCost`
- L879 **export** fn `playRestriction`
- L911 **export** fn `isSummoningSick`
- L920 **export** fn `canAttackWith`
- L924 fn `canAttackWithImpl`
- L938 **export** fn `attackTargets`
- L942 fn `attackTargetsImpl`
- L979 **export** fn `blockersFor`
- L1004 **export** fn `targetCandidates`
- L1031 **export** fn `countQuantity`
- L1049 **export** fn `evalCondition`
- L1188 fn `simpleSpec`
- L1193 **export** fn `multiEvolveSpec`
- L1198 **export** fn `evolveSourceCandidates`
- L1211 **export** fn `validEvolveSources`
- L1221 **export** fn `defaultEvolveSources`
- L1234 **export** fn `evolutionBases`
- L1250 fn `matchesEvolvesFrom`
- L1259 **export** fn `canBeEvolutionSource`
- L1272 **export** fn `choosePayment`
- L1279 **export** fn `untappedPaySources`
- L1287 **export** fn `payMana`
- L1312 fn `assignCivs`
- L1330 **export** fn `altCost`
- L1345 **export** fn `altPayment`
- L1350 **export** fn `altUsable`
- L1364 **export** fn `canPlayAlt`
- L1372 **export** fn `fushigiCandidates`
- L1376 **export** fn `canPlay`
- L1380 fn `canPlayImpl`
- L1400 **export** fn `untappedManaCount`
- L1404 **export** fn `isIdle`
- L1408 **export** fn `instancesIn`
- L1413 **export** fn `attackSwapCandidates`
- L1438 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1051 · and:1053 · or:1055 · compare:1057 · attackedThisTurn:1062 · selfIsEvolution:1064 · summonedThisTurn:1070 · castThisTurn:1072 · turnTally:1074 · chosenDistinctNames:1084 · didNot:1088 · enteredFreeThisTurn:1090 · nthAttackThisTurn:1092 · enteredNamedThisTurn:1094 · firstAttackThisTurn:1096 · crossed:1098 · entry:1102 · godLinked:1111 · shieldForce:1113 · selfPower:1117 · selfAttacking:1122 · civsInBattle:1124 · gearAttached:1136 · selfTapped:1140 · wonBattleThisTurn:1142 · selfEnteredThisTurn:1144 · attackedWithPower:1146 · subjectEnteredFree:1150 · enteredThisTurn:1152 · underCount:1156 · opponentTurn:1158 · inExtraTurn:1160 · shieldsBrokenThisTurn:1162 · playedFreeThisTurn:1164 · enteredByRevolution:1168 · usedThisTurn:1170 · chosenMatches:1172 · firstTapThisTurn:1176

