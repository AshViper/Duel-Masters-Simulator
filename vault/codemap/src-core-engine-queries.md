---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2047行）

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
- L558 **export** fn `canTapAbility`
- L565 **export** fn `gearsOn`
- L570 **export** fn `matchFace`
- L594 **export** interface `ActiveStatic`
- L601 **export** fn `activeStatics`
- L605 fn `activeStaticsImpl`
- L628 **export** fn `abilitiesIgnored`
- L638 fn `faceUpShieldsIgnored`
- L642 fn `turnIgnored`
- L656 fn `permanentIgnores`
- L667 **export** fn `spellEffectsIgnored`
- L674 fn `namedIgnored`
- L683 **export** fn `cardLabel`
- L700 **export** fn `shieldTriggerIgnored`
- L717 **export** fn `shieldTriggerLocked`
- L725 fn `ownerMatches`
- L729 fn `appliesToCreature`
- L739 fn `mergeKeywords`
- L754 **export** fn `keywords`
- L758 fn `keywordsImpl`
- L785 **export** fn `withoutAttackLocks`
- L791 **export** fn `ignoresAttackLocks`
- L795 **export** fn `power`
- L799 fn `powerImpl`
- L822 **export** fn `foeCutCandidates`
- L826 **export** fn `breakerCount`
- L846 fn `justDiving`
- L853 **export** fn `isUntargetable`
- L868 **export** fn `cannotBeAttacked`
- L874 **export** fn `oncePerTurnCostMods`
- L895 **export** fn `effectiveCost`
- L903 fn `effectiveCostImpl`
- L998 fn `civFloor`
- L1003 **export** fn `evolveCount`
- L1008 fn `bestEvolveTotal`
- L1015 **export** fn `usesHyperEnergy`
- L1027 **export** fn `sasageruCandidates`
- L1039 **export** fn `minimalSacrifice`
- L1054 **export** fn `playLimitReached`
- L1069 **export** fn `isAura`
- L1073 **export** fn `isCrossGear`
- L1078 **export** fn `isGrCard`
- L1083 **export** fn `canCross`
- L1093 **export** fn `cannotLeaveNow`
- L1103 **export** fn `cannotLose`
- L1113 **export** fn `handProtected`
- L1118 **export** fn `forcedAttackers`
- L1124 **export** fn `entryBlocked`
- L1142 **export** fn `useBlocked`
- L1161 **export** fn `freeCross`
- L1166 **export** fn `crossCost`
- L1178 **export** fn `crossPayment`
- L1188 **export** fn `playRestriction`
- L1227 **export** fn `isSummoningSick`
- L1236 **export** fn `canAttackWith`
- L1240 fn `canAttackWithImpl`
- L1259 **export** fn `attackTargets`
- L1267 fn `attackTargetsImpl`
- L1314 **export** fn `blockersFor`
- L1344 fn `wantsPermanent`
- L1348 **export** fn `targetCandidates`
- L1377 **export** fn `countQuantity`
- L1412 **export** fn `evalCondition`
- L1639 fn `simpleSpec`
- L1644 **export** fn `multiEvolveSpec`
- L1649 **export** fn `evolveSourceCandidates`
- L1667 fn `slotsMatch`
- L1673 **export** fn `validEvolveSources`
- L1685 **export** fn `defaultEvolveSources`
- L1713 **export** fn `evolutionBases`
- L1735 fn `matchesEvolvesFrom`
- L1744 **export** fn `canBeEvolutionSource`
- L1758 **export** fn `choosePayment`
- L1766 **export** fn `untappedPaySources`
- L1774 **export** fn `manaNumber`
- L1780 **export** fn `payMana`
- L1833 fn `assignCivs`
- L1851 **export** fn `altCost`
- L1862 fn `altCostBase`
- L1889 **export** fn `altPayment`
- L1896 fn `spellUnpayable`
- L1900 **export** fn `altPlaysOf`
- L1917 **export** fn `altUsable`
- L1933 **export** fn `canPlayAlt`
- L1941 **export** fn `fushigiCandidates`
- L1945 **export** fn `canPlay`
- L1949 fn `canPlayImpl`
- L1970 **export** fn `untappedManaCount`
- L1975 **export** fn `resolvingSpells`
- L1982 **export** fn `handCards`
- L1989 **export** fn `zoneList`
- L1993 **export** fn `isIdle`
- L1997 **export** fn `instancesIn`
- L2002 **export** fn `swapOf`
- L2011 **export** fn `attackSwapCandidates`
- L2043 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1414 · and:1416 · or:1418 · compare:1420 · attackedThisTurn:1425 · linkedWith:1427 · extraTurnNow:1433 · selfIsEvolution:1435 · summonedThisTurn:1441 · castThisTurn:1443 · turnTally:1445 · chosenDistinctNames:1461 · didNot:1465 · leftBattleThisTurn:1467 · shieldLeftThisTurn:1469 · gravePutThisTurn:1471 · enteredFreeThisTurn:1473 · nthAttackThisTurn:1475 · enteredNamedThisTurn:1477 · firstAttackThisTurn:1479 · crossed:1481 · entry:1485 · godLinked:1494 · shieldForce:1496 · selfPower:1500 · paidWithRace:1505 · hadUnderCost:1507 · godLinkCount:1509 · selfMatches:1511 · attackingPlayer:1513 · shieldAddedThisTurn:1515 · discardedThisTurn:1517 · destroyedThisTurn:1519 · attackingCreature:1521 · abareAttack:1523 · firstOwnDestroyed:1527 · selfAttacking:1529 · civsInBattle:1531 · hostAlsoGear:1543 · otherEquipped:1547 · firstOfName:1549 · gearAttached:1551 · ownPowerLargest:1555 · underHas:1559 · leftTapped:1561 · manaMoreThanFoe:1563 · soulKinds:1565 · ownFirstTurn:1567 · battleWinsThisTurn:1569 · brokeShieldThisTurn:1571 · selfTapped:1573 · wonBattleThisTurn:1575 · selfEnteredThisTurn:1577 · attackedWithPower:1579 · subjectEnteredFree:1583 · enteredThisTurn:1585 · hasAura:1589 · olCrossed:1591 · underCount:1595 · opponentTurn:1597 · inExtraTurn:1599 · firstAttackOnMe:1601 · shieldsBrokenThisTurn:1603 · playedFreeThisTurn:1605 · enteredByRevolution:1609 · usedThisTurn:1611 · chosenMatches:1613 · selfEnteredByAlt:1617 · selfHyper:1619 · selfSealed:1621 · manaPutThisTurn:1623 · selfUntappedAtStart:1625 · firstTapThisTurn:1627

