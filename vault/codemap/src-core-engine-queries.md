---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2079行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L49 **export** fn `def`
- L84 fn `baseDef`
- L111 fn `creatureIfMet`
- L123 fn `asTamaseed`
- L131 fn `withGodLinks`
- L152 **export** fn `godLinkKinds`
- L159 **export** fn `psychicBackDef`
- L170 fn `asSoul`
- L178 fn `withSouls`
- L198 fn `withSurvivors`
- L214 **export** fn `forbiddenDef`
- L238 **export** fn `isIgnored`
- L248 **export** fn `battleCards`
- L254 **export** fn `battleAndFields`
- L259 **export** fn `castleShields`
- L264 **export** fn `isCastleDef`
- L269 **export** fn `canSummonFromZone`
- L279 **export** fn `canChargeCard`
- L287 **export** fn `graveManaLocked`
- L293 **export** fn `zoneSummonSource`
- L313 fn `shieldCopyDef`
- L321 fn `hyperDef`
- L338 **export** fn `hyperizeCandidates`
- L356 **export** fn `manaHasAllCivs`
- L369 fn `payCivs`
- L376 fn `hasRace`
- L380 **export** fn `matchFilter`
- L390 **export** fn `matchTwinSpellSide`
- L399 fn `matchFilterImpl`
- L565 **export** fn `canTapAbility`
- L572 **export** fn `gearsOn`
- L577 **export** fn `matchFace`
- L601 **export** interface `ActiveStatic`
- L608 **export** fn `activeStatics`
- L612 fn `activeStaticsImpl`
- L635 **export** fn `abilitiesIgnored`
- L645 fn `faceUpShieldsIgnored`
- L649 fn `turnIgnored`
- L663 fn `permanentIgnores`
- L674 **export** fn `spellEffectsIgnored`
- L681 fn `namedIgnored`
- L690 **export** fn `cardLabel`
- L707 **export** fn `shieldTriggerIgnored`
- L724 **export** fn `shieldTriggerLocked`
- L732 fn `ownerMatches`
- L736 fn `appliesToCreature`
- L746 fn `mergeKeywords`
- L761 **export** fn `keywords`
- L765 fn `keywordsImpl`
- L792 **export** fn `withoutAttackLocks`
- L798 **export** fn `ignoresAttackLocks`
- L802 **export** fn `power`
- L806 fn `powerImpl`
- L829 **export** fn `foeCutCandidates`
- L833 **export** fn `breakerCount`
- L853 fn `justDiving`
- L860 **export** fn `isUntargetable`
- L875 **export** fn `cannotBeAttacked`
- L881 **export** fn `oncePerTurnCostMods`
- L902 **export** fn `effectiveCost`
- L910 fn `effectiveCostImpl`
- L1006 fn `civFloor`
- L1011 **export** fn `evolveCount`
- L1016 fn `bestEvolveTotal`
- L1023 **export** fn `tapDiscount`
- L1029 **export** fn `usesHyperEnergy`
- L1041 **export** fn `sasageruCandidates`
- L1053 **export** fn `minimalSacrifice`
- L1068 **export** fn `playLimitReached`
- L1083 **export** fn `isAura`
- L1087 **export** fn `isCrossGear`
- L1092 **export** fn `isGrCard`
- L1097 **export** fn `canCross`
- L1107 **export** fn `cannotLeaveNow`
- L1118 **export** fn `cannotLose`
- L1128 **export** fn `handProtected`
- L1133 **export** fn `forcedAttackers`
- L1139 **export** fn `entryBlocked`
- L1157 **export** fn `useBlocked`
- L1177 **export** fn `freeCross`
- L1182 **export** fn `crossCost`
- L1194 **export** fn `crossPayment`
- L1204 **export** fn `playRestriction`
- L1243 **export** fn `isSummoningSick`
- L1252 **export** fn `canAttackWith`
- L1256 fn `canAttackWithImpl`
- L1276 **export** fn `attackTargets`
- L1284 fn `attackTargetsImpl`
- L1335 **export** fn `blockersFor`
- L1365 fn `wantsPermanent`
- L1369 **export** fn `targetCandidates`
- L1399 **export** fn `faceUpShieldCards`
- L1403 **export** fn `countQuantity`
- L1440 **export** fn `evalCondition`
- L1671 fn `simpleSpec`
- L1676 **export** fn `multiEvolveSpec`
- L1681 **export** fn `evolveSourceCandidates`
- L1699 fn `slotsMatch`
- L1705 **export** fn `validEvolveSources`
- L1717 **export** fn `defaultEvolveSources`
- L1745 **export** fn `evolutionBases`
- L1767 fn `matchesEvolvesFrom`
- L1776 **export** fn `canBeEvolutionSource`
- L1790 **export** fn `choosePayment`
- L1798 **export** fn `untappedPaySources`
- L1806 **export** fn `manaNumber`
- L1812 **export** fn `payMana`
- L1865 fn `assignCivs`
- L1883 **export** fn `altCost`
- L1894 fn `altCostBase`
- L1921 **export** fn `altPayment`
- L1928 fn `spellUnpayable`
- L1932 **export** fn `altPlaysOf`
- L1949 **export** fn `altUsable`
- L1965 **export** fn `canPlayAlt`
- L1973 **export** fn `fushigiCandidates`
- L1977 **export** fn `canPlay`
- L1981 fn `canPlayImpl`
- L2002 **export** fn `untappedManaCount`
- L2007 **export** fn `resolvingSpells`
- L2014 **export** fn `handCards`
- L2021 **export** fn `zoneList`
- L2025 **export** fn `isIdle`
- L2029 **export** fn `instancesIn`
- L2034 **export** fn `swapOf`
- L2043 **export** fn `attackSwapCandidates`
- L2075 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1442 · and:1444 · or:1446 · compare:1448 · attackedThisTurn:1453 · linkedWith:1455 · extraTurnNow:1461 · selfIsEvolution:1463 · summonedThisTurn:1469 · castThisTurn:1471 · turnTally:1473 · chosenDistinctNames:1489 · didNot:1493 · leftBattleThisTurn:1495 · shieldLeftThisTurn:1497 · gravePutThisTurn:1499 · enteredFreeThisTurn:1501 · nthAttackThisTurn:1503 · enteredNamedThisTurn:1505 · firstAttackThisTurn:1507 · crossed:1509 · entry:1513 · godLinked:1522 · shieldForce:1524 · selfPower:1528 · paidWithRace:1533 · hadUnderCost:1535 · godLinkCount:1537 · selfMatches:1539 · attackingPlayer:1541 · shieldAddedThisTurn:1543 · discardedThisTurn:1545 · destroyedThisTurn:1547 · attackingCreature:1549 · abareAttack:1551 · firstOwnDestroyed:1555 · selfAttacking:1557 · civsInBattle:1559 · hostAlsoGear:1571 · otherEquipped:1575 · firstOfName:1577 · gearAttached:1579 · ownPowerLargest:1583 · underHas:1587 · leftTapped:1589 · manaMoreThanFoe:1591 · soulKinds:1593 · ownFirstTurn:1595 · battleWinsThisTurn:1597 · brokeThisAttack:1599 · brokeShieldThisTurn:1601 · selfTapped:1603 · wonBattleThisTurn:1605 · selfEnteredThisTurn:1607 · attackedWithPower:1609 · subjectEnteredFree:1613 · enteredThisTurn:1615 · hasAura:1619 · olCrossed:1623 · underCount:1627 · opponentTurn:1629 · inExtraTurn:1631 · firstAttackOnMe:1633 · shieldsBrokenThisTurn:1635 · playedFreeThisTurn:1637 · enteredByRevolution:1641 · usedThisTurn:1643 · chosenMatches:1645 · selfEnteredByAlt:1649 · selfHyper:1651 · selfSealed:1653 · manaPutThisTurn:1655 · selfUntappedAtStart:1657 · firstTapThisTurn:1659

