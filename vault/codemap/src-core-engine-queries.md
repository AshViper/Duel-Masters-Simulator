---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/queries.ts（1447行）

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
- L943 **export** fn `attackTargets`
- L947 fn `attackTargetsImpl`
- L984 **export** fn `blockersFor`
- L1009 **export** fn `targetCandidates`
- L1036 **export** fn `countQuantity`
- L1054 **export** fn `evalCondition`
- L1193 fn `simpleSpec`
- L1198 **export** fn `multiEvolveSpec`
- L1203 **export** fn `evolveSourceCandidates`
- L1216 **export** fn `validEvolveSources`
- L1226 **export** fn `defaultEvolveSources`
- L1239 **export** fn `evolutionBases`
- L1255 fn `matchesEvolvesFrom`
- L1264 **export** fn `canBeEvolutionSource`
- L1277 **export** fn `choosePayment`
- L1284 **export** fn `untappedPaySources`
- L1292 **export** fn `payMana`
- L1317 fn `assignCivs`
- L1335 **export** fn `altCost`
- L1350 **export** fn `altPayment`
- L1355 **export** fn `altUsable`
- L1369 **export** fn `canPlayAlt`
- L1377 **export** fn `fushigiCandidates`
- L1381 **export** fn `canPlay`
- L1385 fn `canPlayImpl`
- L1405 **export** fn `untappedManaCount`
- L1409 **export** fn `isIdle`
- L1413 **export** fn `instancesIn`
- L1418 **export** fn `attackSwapCandidates`
- L1443 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1056 · and:1058 · or:1060 · compare:1062 · attackedThisTurn:1067 · selfIsEvolution:1069 · summonedThisTurn:1075 · castThisTurn:1077 · turnTally:1079 · chosenDistinctNames:1089 · didNot:1093 · enteredFreeThisTurn:1095 · nthAttackThisTurn:1097 · enteredNamedThisTurn:1099 · firstAttackThisTurn:1101 · crossed:1103 · entry:1107 · godLinked:1116 · shieldForce:1118 · selfPower:1122 · selfAttacking:1127 · civsInBattle:1129 · gearAttached:1141 · selfTapped:1145 · wonBattleThisTurn:1147 · selfEnteredThisTurn:1149 · attackedWithPower:1151 · subjectEnteredFree:1155 · enteredThisTurn:1157 · underCount:1161 · opponentTurn:1163 · inExtraTurn:1165 · shieldsBrokenThisTurn:1167 · playedFreeThisTurn:1169 · enteredByRevolution:1173 · usedThisTurn:1175 · chosenMatches:1177 · firstTapThisTurn:1181

