---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2263行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L438 fn `hasRace`
- L442 **export** fn `matchFilter`
- L452 **export** fn `matchTwinSpellSide`
- L461 fn `matchFilterImpl`
- L645 **export** fn `canTapAbility`
- L655 **export** fn `tapAbilitySources`
- L663 **export** fn `gearsOn`
- L668 **export** fn `matchFace`
- L694 **export** interface `ActiveStatic`
- L701 **export** fn `activeStatics`
- L705 fn `activeStaticsImpl`
- L728 **export** fn `abilitiesIgnored`
- L738 fn `faceUpShieldsIgnored`
- L742 fn `turnIgnored`
- L756 fn `permanentIgnores`
- L767 **export** fn `spellEffectsIgnored`
- L774 fn `namedIgnored`
- L783 **export** fn `cardLabel`
- L800 **export** fn `shieldTriggerIgnored`
- L817 **export** fn `shieldTriggerLocked`
- L825 fn `ownerMatches`
- L829 fn `appliesToCreature`
- L839 fn `mergeKeywords`
- L858 **export** fn `keywords`
- L862 fn `keywordsImpl`
- L889 **export** fn `withoutAttackLocks`
- L895 **export** fn `ignoresAttackLocks`
- L899 **export** fn `power`
- L903 fn `powerImpl`
- L929 **export** fn `foeCutCandidates`
- L933 **export** fn `breakerCount`
- L953 fn `justDiving`
- L960 **export** fn `isUntargetable`
- L975 **export** fn `cannotBeAttacked`
- L981 **export** fn `oncePerTurnCostMods`
- L1002 **export** fn `effectiveCost`
- L1010 fn `effectiveCostImpl`
- L1107 fn `civFloor`
- L1112 **export** fn `evolveCount`
- L1117 fn `bestEvolveTotal`
- L1124 **export** fn `tapDiscount`
- L1130 **export** fn `usesHyperEnergy`
- L1142 **export** fn `sasageruCandidates`
- L1154 **export** fn `minimalSacrifice`
- L1169 **export** fn `playLimitReached`
- L1184 **export** fn `isAura`
- L1188 **export** fn `isCrossGear`
- L1193 **export** fn `isGrCard`
- L1198 **export** fn `canCross`
- L1208 **export** fn `cannotLeaveNow`
- L1219 **export** fn `cannotLose`
- L1229 **export** fn `handProtected`
- L1234 **export** fn `forcedAttackers`
- L1240 **export** const `sharesGraveSpellCiv`
- L1248 **export** fn `entryBlocked`
- L1268 **export** fn `useBlocked`
- L1288 **export** fn `freeCross`
- L1293 **export** fn `crossCost`
- L1305 **export** fn `crossPayment`
- L1315 **export** fn `playRestriction`
- L1364 **export** fn `isSummoningSick`
- L1373 **export** fn `canAttackWith`
- L1377 fn `canAttackWithImpl`
- L1400 **export** fn `attackTargets`
- L1409 fn `attackTargetsImpl`
- L1472 **export** fn `blockersFor`
- L1504 fn `wantsPermanent`
- L1508 **export** fn `targetCandidates`
- L1540 **export** fn `faceUpShieldCards`
- L1544 **export** fn `countQuantity`
- L1584 **export** fn `evalCondition`
- L1852 fn `simpleSpec`
- L1857 **export** fn `multiEvolveSpec`
- L1862 **export** fn `evolveSourceCandidates`
- L1880 fn `slotsMatch`
- L1886 **export** fn `validEvolveSources`
- L1898 **export** fn `defaultEvolveSources`
- L1926 **export** fn `evolutionBases`
- L1948 fn `matchesEvolvesFrom`
- L1957 **export** fn `canBeEvolutionSource`
- L1971 **export** fn `choosePayment`
- L1979 **export** fn `untappedPaySources`
- L1987 **export** fn `manaNumber`
- L1993 **export** fn `payMana`
- L2049 fn `assignCivs`
- L2067 **export** fn `altCost`
- L2078 fn `altCostBase`
- L2105 **export** fn `altPayment`
- L2112 fn `spellUnpayable`
- L2116 **export** fn `altPlaysOf`
- L2133 **export** fn `altUsable`
- L2149 **export** fn `canPlayAlt`
- L2157 **export** fn `fushigiCandidates`
- L2161 **export** fn `canPlay`
- L2165 fn `canPlayImpl`
- L2186 **export** fn `untappedManaCount`
- L2191 **export** fn `resolvingSpells`
- L2198 **export** fn `handCards`
- L2205 **export** fn `zoneList`
- L2209 **export** fn `isIdle`
- L2213 **export** fn `instancesIn`
- L2218 **export** fn `swapOf`
- L2227 **export** fn `attackSwapCandidates`
- L2259 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1586 · and:1588 · or:1590 · compare:1592 · attackedThisTurn:1599 · linkedWith:1601 · extraTurnNow:1607 · selfIsEvolution:1609 · summonedThisTurn:1615 · otherBrokeThisTurn:1617 · castThisTurn:1619 · turnTally:1621 · chosenDistinctNames:1639 · didNot:1643 · leftBattleThisTurn:1645 · shieldLeftThisTurn:1647 · gravePutThisTurn:1649 · enteredFreeThisTurn:1651 · nthAttackThisTurn:1653 · enteredNamedThisTurn:1655 · firstAttackThisTurn:1657 · crossed:1659 · entry:1663 · godLinked:1672 · shieldForce:1674 · selfPower:1678 · paidWithRace:1683 · hadUnderCost:1685 · godLinkCount:1687 · selfMatches:1689 · attackingPlayer:1691 · shieldAddedThisTurn:1693 · discardedThisTurn:1695 · destroyedThisTurn:1697 · attackingCreature:1699 · abareAttack:1701 · firstOwnDestroyed:1705 · selfAttacking:1707 · civsInBattle:1709 · hostAlsoGear:1721 · otherEquipped:1725 · firstOfName:1727 · gearAttached:1729 · ownPowerLargest:1733 · underHas:1737 · chosenLostBattle:1739 · leftTapped:1741 · manaMoreThanFoe:1743 · soulKinds:1745 · chosenTotalCost:1747 · otherAwokeThisTurn:1749 · goingSecond:1751 · enteredLastOwnTurn:1753 · leftByFoeEffect:1755 · ownFirstTurn:1757 · sameNameCount:1759 · battleWinsThisTurn:1763 · brokeThisAttack:1765 · brokeShieldThisTurn:1767 · selfTapped:1769 · wonBattleThisTurn:1772 · selfEnteredThisTurn:1774 · attackedWithPower:1776 · subjectEnteredFree:1780 · enteredThisTurn:1785 · hasAura:1789 · olCrossed:1793 · underCount:1797 · opponentTurn:1799 · inExtraTurn:1801 · selfUnattackedThisTurn:1803 · firstAttackOnMe:1805 · shieldsBrokenThisTurn:1807 · playedFreeThisTurn:1809 · enteredByRevolution:1813 · usedThisTurn:1815 · chosenMatches:1817 · selfEnteredByAlt:1821 · selfHyper:1824 · selfHasWeapon:1826 · selfFirstTap:1828 · selfAttackCount:1829 · selfSealed:1834 · manaPutThisTurn:1836 · selfUntappedAtStart:1838 · firstTapThisTurn:1840

