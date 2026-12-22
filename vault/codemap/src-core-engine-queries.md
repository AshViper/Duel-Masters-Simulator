---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1598行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L33 **export** fn `sealForQueries`
- L37 fn `cached`
- L47 **export** fn `def`
- L68 fn `creatureIfMet`
- L80 fn `asTamaseed`
- L88 fn `withGodLinks`
- L109 **export** fn `godLinkKinds`
- L116 **export** fn `psychicBackDef`
- L128 fn `withSouls`
- L148 fn `withSurvivors`
- L162 **export** fn `forbiddenDef`
- L186 **export** fn `isIgnored`
- L195 **export** fn `battleCards`
- L201 **export** fn `battleAndFields`
- L206 **export** fn `castleShields`
- L210 **export** fn `isCastleDef`
- L215 **export** fn `canSummonFromZone`
- L224 **export** fn `zoneSummonSource`
- L242 fn `hyperDef`
- L259 **export** fn `hyperizeCandidates`
- L277 **export** fn `manaHasAllCivs`
- L288 fn `payCivs`
- L295 fn `hasRace`
- L299 **export** fn `matchFilter`
- L309 **export** fn `matchTwinSpellSide`
- L318 fn `matchFilterImpl`
- L427 **export** fn `canTapAbility`
- L434 **export** fn `gearsOn`
- L439 **export** fn `matchFace`
- L461 **export** interface `ActiveStatic`
- L468 **export** fn `activeStatics`
- L472 fn `activeStaticsImpl`
- L493 **export** fn `abilitiesIgnored`
- L501 fn `turnIgnored`
- L515 fn `permanentIgnores`
- L526 **export** fn `spellEffectsIgnored`
- L533 fn `namedIgnored`
- L542 **export** fn `cardLabel`
- L559 **export** fn `shieldTriggerIgnored`
- L576 **export** fn `shieldTriggerLocked`
- L584 fn `ownerMatches`
- L588 fn `appliesToCreature`
- L598 fn `mergeKeywords`
- L612 **export** fn `keywords`
- L616 fn `keywordsImpl`
- L633 **export** fn `withoutAttackLocks`
- L639 **export** fn `ignoresAttackLocks`
- L643 **export** fn `power`
- L647 fn `powerImpl`
- L667 **export** fn `breakerCount`
- L685 fn `justDiving`
- L692 **export** fn `isUntargetable`
- L702 **export** fn `cannotBeAttacked`
- L708 **export** fn `oncePerTurnCostMods`
- L729 **export** fn `effectiveCost`
- L733 fn `effectiveCostImpl`
- L797 fn `civFloor`
- L802 **export** fn `evolveCount`
- L807 fn `bestEvolveTotal`
- L814 **export** fn `usesHyperEnergy`
- L822 **export** fn `sasageruCandidates`
- L834 **export** fn `minimalSacrifice`
- L849 **export** fn `playLimitReached`
- L864 **export** fn `isAura`
- L868 **export** fn `isCrossGear`
- L873 **export** fn `isGrCard`
- L878 **export** fn `canCross`
- L888 **export** fn `cannotLeaveNow`
- L898 **export** fn `cannotLose`
- L908 **export** fn `handProtected`
- L913 **export** fn `forcedAttackers`
- L918 **export** fn `entryBlocked`
- L929 **export** fn `useBlocked`
- L945 **export** fn `freeCross`
- L950 **export** fn `crossCost`
- L954 **export** fn `playRestriction`
- L987 **export** fn `isSummoningSick`
- L996 **export** fn `canAttackWith`
- L1000 fn `canAttackWithImpl`
- L1019 **export** fn `attackTargets`
- L1023 fn `attackTargetsImpl`
- L1060 **export** fn `blockersFor`
- L1085 **export** fn `targetCandidates`
- L1114 **export** fn `countQuantity`
- L1135 **export** fn `evalCondition`
- L1282 fn `simpleSpec`
- L1287 **export** fn `multiEvolveSpec`
- L1292 **export** fn `evolveSourceCandidates`
- L1305 **export** fn `validEvolveSources`
- L1316 **export** fn `defaultEvolveSources`
- L1340 **export** fn `evolutionBases`
- L1356 fn `matchesEvolvesFrom`
- L1365 **export** fn `canBeEvolutionSource`
- L1379 **export** fn `choosePayment`
- L1386 **export** fn `untappedPaySources`
- L1394 **export** fn `payMana`
- L1440 fn `assignCivs`
- L1458 **export** fn `altCost`
- L1480 **export** fn `altPayment`
- L1485 **export** fn `altUsable`
- L1499 **export** fn `canPlayAlt`
- L1507 **export** fn `fushigiCandidates`
- L1511 **export** fn `canPlay`
- L1515 fn `canPlayImpl`
- L1535 **export** fn `untappedManaCount`
- L1540 **export** fn `resolvingSpells`
- L1547 **export** fn `handCards`
- L1554 **export** fn `zoneList`
- L1558 **export** fn `isIdle`
- L1562 **export** fn `instancesIn`
- L1567 **export** fn `attackSwapCandidates`
- L1594 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1137 · and:1139 · or:1141 · compare:1143 · attackedThisTurn:1148 · selfIsEvolution:1150 · summonedThisTurn:1156 · castThisTurn:1158 · turnTally:1160 · chosenDistinctNames:1170 · didNot:1174 · leftBattleThisTurn:1176 · enteredFreeThisTurn:1178 · nthAttackThisTurn:1180 · enteredNamedThisTurn:1182 · firstAttackThisTurn:1184 · crossed:1186 · entry:1190 · godLinked:1199 · shieldForce:1201 · selfPower:1205 · paidWithRace:1210 · hadUnderCost:1212 · godLinkCount:1214 · selfAttacking:1216 · civsInBattle:1218 · gearAttached:1230 · selfTapped:1234 · wonBattleThisTurn:1236 · selfEnteredThisTurn:1238 · attackedWithPower:1240 · subjectEnteredFree:1244 · enteredThisTurn:1246 · underCount:1250 · opponentTurn:1252 · inExtraTurn:1254 · shieldsBrokenThisTurn:1256 · playedFreeThisTurn:1258 · enteredByRevolution:1262 · usedThisTurn:1264 · chosenMatches:1266 · firstTapThisTurn:1270

