---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/queries.ts（1362行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L32 **export** fn `sealForQueries`
- L36 fn `cached`
- L46 **export** fn `def`
- L67 fn `creatureIfMet`
- L78 fn `asTamaseed`
- L86 fn `withGodLinks`
- L107 **export** fn `godLinkKinds`
- L114 **export** fn `psychicBackDef`
- L126 fn `withSouls`
- L146 fn `withSurvivors`
- L160 **export** fn `forbiddenDef`
- L184 **export** fn `isIgnored`
- L192 **export** fn `battleCards`
- L198 **export** fn `battleAndFields`
- L203 **export** fn `canSummonFromZone`
- L212 **export** fn `zoneSummonSource`
- L230 fn `hyperDef`
- L247 **export** fn `hyperizeCandidates`
- L264 **export** fn `manaHasAllCivs`
- L269 fn `payCivs`
- L275 **export** fn `matchFilter`
- L377 **export** fn `canTapAbility`
- L384 **export** fn `gearsOn`
- L389 **export** fn `matchFace`
- L411 **export** interface `ActiveStatic`
- L418 **export** fn `activeStatics`
- L422 fn `activeStaticsImpl`
- L443 **export** fn `abilitiesIgnored`
- L450 **export** fn `shieldTriggerLocked`
- L458 fn `ownerMatches`
- L462 fn `appliesToCreature`
- L472 fn `mergeKeywords`
- L486 **export** fn `keywords`
- L490 fn `keywordsImpl`
- L507 **export** fn `withoutAttackLocks`
- L513 **export** fn `ignoresAttackLocks`
- L517 **export** fn `power`
- L521 fn `powerImpl`
- L541 **export** fn `breakerCount`
- L559 fn `justDiving`
- L566 **export** fn `isUntargetable`
- L575 **export** fn `cannotBeAttacked`
- L581 **export** fn `oncePerTurnCostMods`
- L602 **export** fn `effectiveCost`
- L606 fn `effectiveCostImpl`
- L663 **export** fn `usesHyperEnergy`
- L671 **export** fn `sasageruCandidates`
- L683 **export** fn `minimalSacrifice`
- L698 **export** fn `playLimitReached`
- L713 **export** fn `isAura`
- L717 **export** fn `isCrossGear`
- L722 **export** fn `isGrCard`
- L727 **export** fn `canCross`
- L737 **export** fn `cannotLeaveNow`
- L747 **export** fn `cannotLose`
- L757 **export** fn `handProtected`
- L762 **export** fn `forcedAttackers`
- L767 **export** fn `entryBlocked`
- L778 **export** fn `useBlocked`
- L794 **export** fn `freeCross`
- L799 **export** fn `crossCost`
- L803 **export** fn `playRestriction`
- L833 **export** fn `isSummoningSick`
- L842 **export** fn `canAttackWith`
- L846 fn `canAttackWithImpl`
- L860 **export** fn `attackTargets`
- L864 fn `attackTargetsImpl`
- L900 **export** fn `blockersFor`
- L925 **export** fn `targetCandidates`
- L952 **export** fn `countQuantity`
- L970 **export** fn `evalCondition`
- L1109 fn `simpleSpec`
- L1114 **export** fn `multiEvolveSpec`
- L1119 **export** fn `evolveSourceCandidates`
- L1132 **export** fn `validEvolveSources`
- L1142 **export** fn `defaultEvolveSources`
- L1155 **export** fn `evolutionBases`
- L1171 fn `matchesEvolvesFrom`
- L1180 **export** fn `canBeEvolutionSource`
- L1193 **export** fn `choosePayment`
- L1200 **export** fn `untappedPaySources`
- L1208 **export** fn `payMana`
- L1233 fn `assignCivs`
- L1251 **export** fn `altCost`
- L1266 **export** fn `altPayment`
- L1271 **export** fn `altUsable`
- L1285 **export** fn `canPlayAlt`
- L1293 **export** fn `fushigiCandidates`
- L1297 **export** fn `canPlay`
- L1301 fn `canPlayImpl`
- L1321 **export** fn `untappedManaCount`
- L1325 **export** fn `isIdle`
- L1329 **export** fn `instancesIn`
- L1334 **export** fn `attackSwapCandidates`
- L1358 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:972 · and:974 · or:976 · compare:978 · attackedThisTurn:983 · selfIsEvolution:985 · summonedThisTurn:991 · castThisTurn:993 · turnTally:995 · chosenDistinctNames:1005 · didNot:1009 · enteredFreeThisTurn:1011 · nthAttackThisTurn:1013 · enteredNamedThisTurn:1015 · firstAttackThisTurn:1017 · crossed:1019 · entry:1023 · godLinked:1032 · shieldForce:1034 · selfPower:1038 · selfAttacking:1043 · civsInBattle:1045 · gearAttached:1057 · selfTapped:1061 · wonBattleThisTurn:1063 · selfEnteredThisTurn:1065 · attackedWithPower:1067 · subjectEnteredFree:1071 · enteredThisTurn:1073 · underCount:1077 · opponentTurn:1079 · inExtraTurn:1081 · shieldsBrokenThisTurn:1083 · playedFreeThisTurn:1085 · enteredByRevolution:1089 · usedThisTurn:1091 · chosenMatches:1093 · firstTapThisTurn:1097

