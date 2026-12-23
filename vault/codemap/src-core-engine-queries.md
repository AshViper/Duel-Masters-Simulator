---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（1878行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L65 fn `baseDef`
- L89 fn `creatureIfMet`
- L101 fn `asTamaseed`
- L109 fn `withGodLinks`
- L130 **export** fn `godLinkKinds`
- L137 **export** fn `psychicBackDef`
- L149 fn `withSouls`
- L169 fn `withSurvivors`
- L183 **export** fn `forbiddenDef`
- L207 **export** fn `isIgnored`
- L217 **export** fn `battleCards`
- L223 **export** fn `battleAndFields`
- L228 **export** fn `castleShields`
- L233 **export** fn `isCastleDef`
- L238 **export** fn `canSummonFromZone`
- L248 **export** fn `canChargeCard`
- L256 **export** fn `graveManaLocked`
- L262 **export** fn `zoneSummonSource`
- L279 fn `shieldCopyDef`
- L287 fn `hyperDef`
- L304 **export** fn `hyperizeCandidates`
- L322 **export** fn `manaHasAllCivs`
- L335 fn `payCivs`
- L342 fn `hasRace`
- L346 **export** fn `matchFilter`
- L356 **export** fn `matchTwinSpellSide`
- L365 fn `matchFilterImpl`
- L512 **export** fn `canTapAbility`
- L519 **export** fn `gearsOn`
- L524 **export** fn `matchFace`
- L548 **export** interface `ActiveStatic`
- L555 **export** fn `activeStatics`
- L559 fn `activeStaticsImpl`
- L580 **export** fn `abilitiesIgnored`
- L588 fn `turnIgnored`
- L602 fn `permanentIgnores`
- L613 **export** fn `spellEffectsIgnored`
- L620 fn `namedIgnored`
- L629 **export** fn `cardLabel`
- L646 **export** fn `shieldTriggerIgnored`
- L663 **export** fn `shieldTriggerLocked`
- L671 fn `ownerMatches`
- L675 fn `appliesToCreature`
- L685 fn `mergeKeywords`
- L700 **export** fn `keywords`
- L704 fn `keywordsImpl`
- L730 **export** fn `withoutAttackLocks`
- L736 **export** fn `ignoresAttackLocks`
- L740 **export** fn `power`
- L744 fn `powerImpl`
- L765 **export** fn `breakerCount`
- L785 fn `justDiving`
- L792 **export** fn `isUntargetable`
- L805 **export** fn `cannotBeAttacked`
- L811 **export** fn `oncePerTurnCostMods`
- L832 **export** fn `effectiveCost`
- L840 fn `effectiveCostImpl`
- L910 fn `civFloor`
- L915 **export** fn `evolveCount`
- L920 fn `bestEvolveTotal`
- L927 **export** fn `usesHyperEnergy`
- L939 **export** fn `sasageruCandidates`
- L951 **export** fn `minimalSacrifice`
- L966 **export** fn `playLimitReached`
- L981 **export** fn `isAura`
- L985 **export** fn `isCrossGear`
- L990 **export** fn `isGrCard`
- L995 **export** fn `canCross`
- L1005 **export** fn `cannotLeaveNow`
- L1015 **export** fn `cannotLose`
- L1025 **export** fn `handProtected`
- L1030 **export** fn `forcedAttackers`
- L1036 **export** fn `entryBlocked`
- L1053 **export** fn `useBlocked`
- L1071 **export** fn `freeCross`
- L1076 **export** fn `crossCost`
- L1088 **export** fn `crossPayment`
- L1093 **export** fn `playRestriction`
- L1129 **export** fn `isSummoningSick`
- L1138 **export** fn `canAttackWith`
- L1142 fn `canAttackWithImpl`
- L1161 **export** fn `attackTargets`
- L1165 fn `attackTargetsImpl`
- L1211 **export** fn `blockersFor`
- L1241 fn `wantsPermanent`
- L1245 **export** fn `targetCandidates`
- L1274 **export** fn `countQuantity`
- L1304 **export** fn `evalCondition`
- L1511 fn `simpleSpec`
- L1516 **export** fn `multiEvolveSpec`
- L1521 **export** fn `evolveSourceCandidates`
- L1539 fn `slotsMatch`
- L1545 **export** fn `validEvolveSources`
- L1557 **export** fn `defaultEvolveSources`
- L1585 **export** fn `evolutionBases`
- L1603 fn `matchesEvolvesFrom`
- L1612 **export** fn `canBeEvolutionSource`
- L1626 **export** fn `choosePayment`
- L1633 **export** fn `untappedPaySources`
- L1641 **export** fn `manaNumber`
- L1647 **export** fn `payMana`
- L1699 fn `assignCivs`
- L1717 **export** fn `altCost`
- L1740 **export** fn `altPayment`
- L1745 **export** fn `altPlaysOf`
- L1762 **export** fn `altUsable`
- L1778 **export** fn `canPlayAlt`
- L1786 **export** fn `fushigiCandidates`
- L1790 **export** fn `canPlay`
- L1794 fn `canPlayImpl`
- L1815 **export** fn `untappedManaCount`
- L1820 **export** fn `resolvingSpells`
- L1827 **export** fn `handCards`
- L1834 **export** fn `zoneList`
- L1838 **export** fn `isIdle`
- L1842 **export** fn `instancesIn`
- L1847 **export** fn `attackSwapCandidates`
- L1874 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1306 · and:1308 · or:1310 · compare:1312 · attackedThisTurn:1317 · linkedWith:1319 · extraTurnNow:1325 · selfIsEvolution:1327 · summonedThisTurn:1333 · castThisTurn:1335 · turnTally:1337 · chosenDistinctNames:1351 · didNot:1355 · leftBattleThisTurn:1357 · shieldLeftThisTurn:1359 · gravePutThisTurn:1361 · enteredFreeThisTurn:1363 · nthAttackThisTurn:1365 · enteredNamedThisTurn:1367 · firstAttackThisTurn:1369 · crossed:1371 · entry:1375 · godLinked:1384 · shieldForce:1386 · selfPower:1390 · paidWithRace:1395 · hadUnderCost:1397 · godLinkCount:1399 · selfMatches:1401 · attackingPlayer:1403 · shieldAddedThisTurn:1405 · discardedThisTurn:1407 · destroyedThisTurn:1409 · selfAttacking:1411 · civsInBattle:1413 · gearAttached:1425 · ownPowerLargest:1429 · underHas:1433 · leftTapped:1435 · manaMoreThanFoe:1437 · soulKinds:1439 · ownFirstTurn:1441 · battleWinsThisTurn:1443 · brokeShieldThisTurn:1445 · selfTapped:1447 · wonBattleThisTurn:1449 · selfEnteredThisTurn:1451 · attackedWithPower:1453 · subjectEnteredFree:1457 · enteredThisTurn:1459 · hasAura:1463 · olCrossed:1465 · underCount:1469 · opponentTurn:1471 · inExtraTurn:1473 · shieldsBrokenThisTurn:1475 · playedFreeThisTurn:1477 · enteredByRevolution:1481 · usedThisTurn:1483 · chosenMatches:1485 · selfEnteredByAlt:1489 · selfHyper:1491 · selfSealed:1493 · manaPutThisTurn:1495 · selfUntappedAtStart:1497 · firstTapThisTurn:1499

