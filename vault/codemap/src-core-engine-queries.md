---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（1959行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L72 fn `baseDef`
- L97 fn `creatureIfMet`
- L109 fn `asTamaseed`
- L117 fn `withGodLinks`
- L138 **export** fn `godLinkKinds`
- L145 **export** fn `psychicBackDef`
- L157 fn `withSouls`
- L177 fn `withSurvivors`
- L191 **export** fn `forbiddenDef`
- L215 **export** fn `isIgnored`
- L225 **export** fn `battleCards`
- L231 **export** fn `battleAndFields`
- L236 **export** fn `castleShields`
- L241 **export** fn `isCastleDef`
- L246 **export** fn `canSummonFromZone`
- L256 **export** fn `canChargeCard`
- L264 **export** fn `graveManaLocked`
- L270 **export** fn `zoneSummonSource`
- L290 fn `shieldCopyDef`
- L298 fn `hyperDef`
- L315 **export** fn `hyperizeCandidates`
- L333 **export** fn `manaHasAllCivs`
- L346 fn `payCivs`
- L353 fn `hasRace`
- L357 **export** fn `matchFilter`
- L367 **export** fn `matchTwinSpellSide`
- L376 fn `matchFilterImpl`
- L531 **export** fn `canTapAbility`
- L538 **export** fn `gearsOn`
- L543 **export** fn `matchFace`
- L567 **export** interface `ActiveStatic`
- L574 **export** fn `activeStatics`
- L578 fn `activeStaticsImpl`
- L601 **export** fn `abilitiesIgnored`
- L609 fn `turnIgnored`
- L623 fn `permanentIgnores`
- L634 **export** fn `spellEffectsIgnored`
- L641 fn `namedIgnored`
- L650 **export** fn `cardLabel`
- L667 **export** fn `shieldTriggerIgnored`
- L684 **export** fn `shieldTriggerLocked`
- L692 fn `ownerMatches`
- L696 fn `appliesToCreature`
- L706 fn `mergeKeywords`
- L721 **export** fn `keywords`
- L725 fn `keywordsImpl`
- L751 **export** fn `withoutAttackLocks`
- L757 **export** fn `ignoresAttackLocks`
- L761 **export** fn `power`
- L765 fn `powerImpl`
- L788 **export** fn `foeCutCandidates`
- L792 **export** fn `breakerCount`
- L812 fn `justDiving`
- L819 **export** fn `isUntargetable`
- L832 **export** fn `cannotBeAttacked`
- L838 **export** fn `oncePerTurnCostMods`
- L859 **export** fn `effectiveCost`
- L867 fn `effectiveCostImpl`
- L948 fn `civFloor`
- L953 **export** fn `evolveCount`
- L958 fn `bestEvolveTotal`
- L965 **export** fn `usesHyperEnergy`
- L977 **export** fn `sasageruCandidates`
- L989 **export** fn `minimalSacrifice`
- L1004 **export** fn `playLimitReached`
- L1019 **export** fn `isAura`
- L1023 **export** fn `isCrossGear`
- L1028 **export** fn `isGrCard`
- L1033 **export** fn `canCross`
- L1043 **export** fn `cannotLeaveNow`
- L1053 **export** fn `cannotLose`
- L1063 **export** fn `handProtected`
- L1068 **export** fn `forcedAttackers`
- L1074 **export** fn `entryBlocked`
- L1091 **export** fn `useBlocked`
- L1110 **export** fn `freeCross`
- L1115 **export** fn `crossCost`
- L1127 **export** fn `crossPayment`
- L1132 **export** fn `playRestriction`
- L1170 **export** fn `isSummoningSick`
- L1179 **export** fn `canAttackWith`
- L1183 fn `canAttackWithImpl`
- L1202 **export** fn `attackTargets`
- L1210 fn `attackTargetsImpl`
- L1257 **export** fn `blockersFor`
- L1287 fn `wantsPermanent`
- L1291 **export** fn `targetCandidates`
- L1320 **export** fn `countQuantity`
- L1354 **export** fn `evalCondition`
- L1577 fn `simpleSpec`
- L1582 **export** fn `multiEvolveSpec`
- L1587 **export** fn `evolveSourceCandidates`
- L1605 fn `slotsMatch`
- L1611 **export** fn `validEvolveSources`
- L1623 **export** fn `defaultEvolveSources`
- L1651 **export** fn `evolutionBases`
- L1669 fn `matchesEvolvesFrom`
- L1678 **export** fn `canBeEvolutionSource`
- L1692 **export** fn `choosePayment`
- L1699 **export** fn `untappedPaySources`
- L1707 **export** fn `manaNumber`
- L1713 **export** fn `payMana`
- L1765 fn `assignCivs`
- L1783 **export** fn `altCost`
- L1794 fn `altCostBase`
- L1821 **export** fn `altPayment`
- L1826 **export** fn `altPlaysOf`
- L1843 **export** fn `altUsable`
- L1859 **export** fn `canPlayAlt`
- L1867 **export** fn `fushigiCandidates`
- L1871 **export** fn `canPlay`
- L1875 fn `canPlayImpl`
- L1896 **export** fn `untappedManaCount`
- L1901 **export** fn `resolvingSpells`
- L1908 **export** fn `handCards`
- L1915 **export** fn `zoneList`
- L1919 **export** fn `isIdle`
- L1923 **export** fn `instancesIn`
- L1928 **export** fn `attackSwapCandidates`
- L1955 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1356 · and:1358 · or:1360 · compare:1362 · attackedThisTurn:1367 · linkedWith:1369 · extraTurnNow:1375 · selfIsEvolution:1377 · summonedThisTurn:1383 · castThisTurn:1385 · turnTally:1387 · chosenDistinctNames:1401 · didNot:1405 · leftBattleThisTurn:1407 · shieldLeftThisTurn:1409 · gravePutThisTurn:1411 · enteredFreeThisTurn:1413 · nthAttackThisTurn:1415 · enteredNamedThisTurn:1417 · firstAttackThisTurn:1419 · crossed:1421 · entry:1425 · godLinked:1434 · shieldForce:1436 · selfPower:1440 · paidWithRace:1445 · hadUnderCost:1447 · godLinkCount:1449 · selfMatches:1451 · attackingPlayer:1453 · shieldAddedThisTurn:1455 · discardedThisTurn:1457 · destroyedThisTurn:1459 · attackingCreature:1461 · abareAttack:1463 · firstOwnDestroyed:1467 · selfAttacking:1469 · civsInBattle:1471 · hostAlsoGear:1483 · otherEquipped:1487 · firstOfName:1489 · gearAttached:1491 · ownPowerLargest:1495 · underHas:1499 · leftTapped:1501 · manaMoreThanFoe:1503 · soulKinds:1505 · ownFirstTurn:1507 · battleWinsThisTurn:1509 · brokeShieldThisTurn:1511 · selfTapped:1513 · wonBattleThisTurn:1515 · selfEnteredThisTurn:1517 · attackedWithPower:1519 · subjectEnteredFree:1523 · enteredThisTurn:1525 · hasAura:1529 · olCrossed:1531 · underCount:1535 · opponentTurn:1537 · inExtraTurn:1539 · shieldsBrokenThisTurn:1541 · playedFreeThisTurn:1543 · enteredByRevolution:1547 · usedThisTurn:1549 · chosenMatches:1551 · selfEnteredByAlt:1555 · selfHyper:1557 · selfSealed:1559 · manaPutThisTurn:1561 · selfUntappedAtStart:1563 · firstTapThisTurn:1565

