---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2144行）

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
- L266 **export** fn `isFortified`
- L270 **export** fn `isCastleDef`
- L275 **export** fn `canSummonFromZone`
- L285 **export** fn `canChargeCard`
- L293 **export** fn `graveManaLocked`
- L299 **export** fn `zoneSummonSource`
- L319 fn `shieldCopyDef`
- L327 fn `hyperDef`
- L344 **export** fn `hyperizeCandidates`
- L362 **export** fn `manaHasAllCivs`
- L375 fn `payCivs`
- L382 fn `hasRace`
- L386 **export** fn `matchFilter`
- L396 **export** fn `matchTwinSpellSide`
- L405 fn `matchFilterImpl`
- L578 **export** fn `canTapAbility`
- L589 **export** fn `gearsOn`
- L594 **export** fn `matchFace`
- L620 **export** interface `ActiveStatic`
- L627 **export** fn `activeStatics`
- L631 fn `activeStaticsImpl`
- L654 **export** fn `abilitiesIgnored`
- L664 fn `faceUpShieldsIgnored`
- L668 fn `turnIgnored`
- L682 fn `permanentIgnores`
- L693 **export** fn `spellEffectsIgnored`
- L700 fn `namedIgnored`
- L709 **export** fn `cardLabel`
- L726 **export** fn `shieldTriggerIgnored`
- L743 **export** fn `shieldTriggerLocked`
- L751 fn `ownerMatches`
- L755 fn `appliesToCreature`
- L765 fn `mergeKeywords`
- L784 **export** fn `keywords`
- L788 fn `keywordsImpl`
- L815 **export** fn `withoutAttackLocks`
- L821 **export** fn `ignoresAttackLocks`
- L825 **export** fn `power`
- L829 fn `powerImpl`
- L852 **export** fn `foeCutCandidates`
- L856 **export** fn `breakerCount`
- L876 fn `justDiving`
- L883 **export** fn `isUntargetable`
- L898 **export** fn `cannotBeAttacked`
- L904 **export** fn `oncePerTurnCostMods`
- L925 **export** fn `effectiveCost`
- L933 fn `effectiveCostImpl`
- L1030 fn `civFloor`
- L1035 **export** fn `evolveCount`
- L1040 fn `bestEvolveTotal`
- L1047 **export** fn `tapDiscount`
- L1053 **export** fn `usesHyperEnergy`
- L1065 **export** fn `sasageruCandidates`
- L1077 **export** fn `minimalSacrifice`
- L1092 **export** fn `playLimitReached`
- L1107 **export** fn `isAura`
- L1111 **export** fn `isCrossGear`
- L1116 **export** fn `isGrCard`
- L1121 **export** fn `canCross`
- L1131 **export** fn `cannotLeaveNow`
- L1142 **export** fn `cannotLose`
- L1152 **export** fn `handProtected`
- L1157 **export** fn `forcedAttackers`
- L1163 **export** fn `entryBlocked`
- L1181 **export** fn `useBlocked`
- L1201 **export** fn `freeCross`
- L1206 **export** fn `crossCost`
- L1218 **export** fn `crossPayment`
- L1228 **export** fn `playRestriction`
- L1271 **export** fn `isSummoningSick`
- L1280 **export** fn `canAttackWith`
- L1284 fn `canAttackWithImpl`
- L1304 **export** fn `attackTargets`
- L1312 fn `attackTargetsImpl`
- L1374 **export** fn `blockersFor`
- L1406 fn `wantsPermanent`
- L1410 **export** fn `targetCandidates`
- L1440 **export** fn `faceUpShieldCards`
- L1444 **export** fn `countQuantity`
- L1482 **export** fn `evalCondition`
- L1734 fn `simpleSpec`
- L1739 **export** fn `multiEvolveSpec`
- L1744 **export** fn `evolveSourceCandidates`
- L1762 fn `slotsMatch`
- L1768 **export** fn `validEvolveSources`
- L1780 **export** fn `defaultEvolveSources`
- L1808 **export** fn `evolutionBases`
- L1830 fn `matchesEvolvesFrom`
- L1839 **export** fn `canBeEvolutionSource`
- L1853 **export** fn `choosePayment`
- L1861 **export** fn `untappedPaySources`
- L1869 **export** fn `manaNumber`
- L1875 **export** fn `payMana`
- L1930 fn `assignCivs`
- L1948 **export** fn `altCost`
- L1959 fn `altCostBase`
- L1986 **export** fn `altPayment`
- L1993 fn `spellUnpayable`
- L1997 **export** fn `altPlaysOf`
- L2014 **export** fn `altUsable`
- L2030 **export** fn `canPlayAlt`
- L2038 **export** fn `fushigiCandidates`
- L2042 **export** fn `canPlay`
- L2046 fn `canPlayImpl`
- L2067 **export** fn `untappedManaCount`
- L2072 **export** fn `resolvingSpells`
- L2079 **export** fn `handCards`
- L2086 **export** fn `zoneList`
- L2090 **export** fn `isIdle`
- L2094 **export** fn `instancesIn`
- L2099 **export** fn `swapOf`
- L2108 **export** fn `attackSwapCandidates`
- L2140 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1484 · and:1486 · or:1488 · compare:1490 · attackedThisTurn:1495 · linkedWith:1497 · extraTurnNow:1503 · selfIsEvolution:1505 · summonedThisTurn:1511 · castThisTurn:1513 · turnTally:1515 · chosenDistinctNames:1533 · didNot:1537 · leftBattleThisTurn:1539 · shieldLeftThisTurn:1541 · gravePutThisTurn:1543 · enteredFreeThisTurn:1545 · nthAttackThisTurn:1547 · enteredNamedThisTurn:1549 · firstAttackThisTurn:1551 · crossed:1553 · entry:1557 · godLinked:1566 · shieldForce:1568 · selfPower:1572 · paidWithRace:1577 · hadUnderCost:1579 · godLinkCount:1581 · selfMatches:1583 · attackingPlayer:1585 · shieldAddedThisTurn:1587 · discardedThisTurn:1589 · destroyedThisTurn:1591 · attackingCreature:1593 · abareAttack:1595 · firstOwnDestroyed:1599 · selfAttacking:1601 · civsInBattle:1603 · hostAlsoGear:1615 · otherEquipped:1619 · firstOfName:1621 · gearAttached:1623 · ownPowerLargest:1627 · underHas:1631 · leftTapped:1633 · manaMoreThanFoe:1635 · soulKinds:1637 · chosenTotalCost:1639 · otherAwokeThisTurn:1641 · goingSecond:1643 · enteredLastOwnTurn:1645 · leftByFoeEffect:1647 · ownFirstTurn:1649 · battleWinsThisTurn:1651 · brokeThisAttack:1653 · brokeShieldThisTurn:1655 · selfTapped:1657 · wonBattleThisTurn:1660 · selfEnteredThisTurn:1662 · attackedWithPower:1664 · subjectEnteredFree:1668 · enteredThisTurn:1670 · hasAura:1674 · olCrossed:1678 · underCount:1682 · opponentTurn:1684 · inExtraTurn:1686 · firstAttackOnMe:1688 · shieldsBrokenThisTurn:1690 · playedFreeThisTurn:1692 · enteredByRevolution:1696 · usedThisTurn:1698 · chosenMatches:1700 · selfEnteredByAlt:1704 · selfHyper:1706 · selfHasWeapon:1708 · selfFirstTap:1710 · selfAttackCount:1711 · selfSealed:1716 · manaPutThisTurn:1718 · selfUntappedAtStart:1720 · firstTapThisTurn:1722

