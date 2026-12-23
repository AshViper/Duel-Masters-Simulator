---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2115行）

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
- L577 **export** fn `canTapAbility`
- L588 **export** fn `gearsOn`
- L593 **export** fn `matchFace`
- L618 **export** interface `ActiveStatic`
- L625 **export** fn `activeStatics`
- L629 fn `activeStaticsImpl`
- L652 **export** fn `abilitiesIgnored`
- L662 fn `faceUpShieldsIgnored`
- L666 fn `turnIgnored`
- L680 fn `permanentIgnores`
- L691 **export** fn `spellEffectsIgnored`
- L698 fn `namedIgnored`
- L707 **export** fn `cardLabel`
- L724 **export** fn `shieldTriggerIgnored`
- L741 **export** fn `shieldTriggerLocked`
- L749 fn `ownerMatches`
- L753 fn `appliesToCreature`
- L763 fn `mergeKeywords`
- L780 **export** fn `keywords`
- L784 fn `keywordsImpl`
- L811 **export** fn `withoutAttackLocks`
- L817 **export** fn `ignoresAttackLocks`
- L821 **export** fn `power`
- L825 fn `powerImpl`
- L848 **export** fn `foeCutCandidates`
- L852 **export** fn `breakerCount`
- L872 fn `justDiving`
- L879 **export** fn `isUntargetable`
- L894 **export** fn `cannotBeAttacked`
- L900 **export** fn `oncePerTurnCostMods`
- L921 **export** fn `effectiveCost`
- L929 fn `effectiveCostImpl`
- L1026 fn `civFloor`
- L1031 **export** fn `evolveCount`
- L1036 fn `bestEvolveTotal`
- L1043 **export** fn `tapDiscount`
- L1049 **export** fn `usesHyperEnergy`
- L1061 **export** fn `sasageruCandidates`
- L1073 **export** fn `minimalSacrifice`
- L1088 **export** fn `playLimitReached`
- L1103 **export** fn `isAura`
- L1107 **export** fn `isCrossGear`
- L1112 **export** fn `isGrCard`
- L1117 **export** fn `canCross`
- L1127 **export** fn `cannotLeaveNow`
- L1138 **export** fn `cannotLose`
- L1148 **export** fn `handProtected`
- L1153 **export** fn `forcedAttackers`
- L1159 **export** fn `entryBlocked`
- L1177 **export** fn `useBlocked`
- L1197 **export** fn `freeCross`
- L1202 **export** fn `crossCost`
- L1214 **export** fn `crossPayment`
- L1224 **export** fn `playRestriction`
- L1267 **export** fn `isSummoningSick`
- L1276 **export** fn `canAttackWith`
- L1280 fn `canAttackWithImpl`
- L1300 **export** fn `attackTargets`
- L1308 fn `attackTargetsImpl`
- L1363 **export** fn `blockersFor`
- L1394 fn `wantsPermanent`
- L1398 **export** fn `targetCandidates`
- L1428 **export** fn `faceUpShieldCards`
- L1432 **export** fn `countQuantity`
- L1470 **export** fn `evalCondition`
- L1707 fn `simpleSpec`
- L1712 **export** fn `multiEvolveSpec`
- L1717 **export** fn `evolveSourceCandidates`
- L1735 fn `slotsMatch`
- L1741 **export** fn `validEvolveSources`
- L1753 **export** fn `defaultEvolveSources`
- L1781 **export** fn `evolutionBases`
- L1803 fn `matchesEvolvesFrom`
- L1812 **export** fn `canBeEvolutionSource`
- L1826 **export** fn `choosePayment`
- L1834 **export** fn `untappedPaySources`
- L1842 **export** fn `manaNumber`
- L1848 **export** fn `payMana`
- L1901 fn `assignCivs`
- L1919 **export** fn `altCost`
- L1930 fn `altCostBase`
- L1957 **export** fn `altPayment`
- L1964 fn `spellUnpayable`
- L1968 **export** fn `altPlaysOf`
- L1985 **export** fn `altUsable`
- L2001 **export** fn `canPlayAlt`
- L2009 **export** fn `fushigiCandidates`
- L2013 **export** fn `canPlay`
- L2017 fn `canPlayImpl`
- L2038 **export** fn `untappedManaCount`
- L2043 **export** fn `resolvingSpells`
- L2050 **export** fn `handCards`
- L2057 **export** fn `zoneList`
- L2061 **export** fn `isIdle`
- L2065 **export** fn `instancesIn`
- L2070 **export** fn `swapOf`
- L2079 **export** fn `attackSwapCandidates`
- L2111 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1472 · and:1474 · or:1476 · compare:1478 · attackedThisTurn:1483 · linkedWith:1485 · extraTurnNow:1491 · selfIsEvolution:1493 · summonedThisTurn:1499 · castThisTurn:1501 · turnTally:1503 · chosenDistinctNames:1519 · didNot:1523 · leftBattleThisTurn:1525 · shieldLeftThisTurn:1527 · gravePutThisTurn:1529 · enteredFreeThisTurn:1531 · nthAttackThisTurn:1533 · enteredNamedThisTurn:1535 · firstAttackThisTurn:1537 · crossed:1539 · entry:1543 · godLinked:1552 · shieldForce:1554 · selfPower:1558 · paidWithRace:1563 · hadUnderCost:1565 · godLinkCount:1567 · selfMatches:1569 · attackingPlayer:1571 · shieldAddedThisTurn:1573 · discardedThisTurn:1575 · destroyedThisTurn:1577 · attackingCreature:1579 · abareAttack:1581 · firstOwnDestroyed:1585 · selfAttacking:1587 · civsInBattle:1589 · hostAlsoGear:1601 · otherEquipped:1605 · firstOfName:1607 · gearAttached:1609 · ownPowerLargest:1613 · underHas:1617 · leftTapped:1619 · manaMoreThanFoe:1621 · soulKinds:1623 · goingSecond:1625 · enteredLastOwnTurn:1627 · leftByFoeEffect:1629 · ownFirstTurn:1631 · battleWinsThisTurn:1633 · brokeThisAttack:1635 · brokeShieldThisTurn:1637 · selfTapped:1639 · wonBattleThisTurn:1641 · selfEnteredThisTurn:1643 · attackedWithPower:1645 · subjectEnteredFree:1649 · enteredThisTurn:1651 · hasAura:1655 · olCrossed:1659 · underCount:1663 · opponentTurn:1665 · inExtraTurn:1667 · firstAttackOnMe:1669 · shieldsBrokenThisTurn:1671 · playedFreeThisTurn:1673 · enteredByRevolution:1677 · usedThisTurn:1679 · chosenMatches:1681 · selfEnteredByAlt:1685 · selfHyper:1687 · selfSealed:1689 · manaPutThisTurn:1691 · selfUntappedAtStart:1693 · firstTapThisTurn:1695

