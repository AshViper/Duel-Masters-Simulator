---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2333行）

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
- L659 **export** fn `canTapAbility`
- L669 **export** fn `tapAbilitySources`
- L677 **export** fn `gearsOn`
- L682 **export** fn `matchFace`
- L708 **export** interface `ActiveStatic`
- L715 **export** fn `activeStatics`
- L719 fn `activeStaticsImpl`
- L742 **export** fn `abilitiesIgnored`
- L752 fn `faceUpShieldsIgnored`
- L756 fn `turnIgnored`
- L770 fn `permanentIgnores`
- L781 **export** fn `spellEffectsIgnored`
- L788 fn `namedIgnored`
- L797 **export** fn `cardLabel`
- L814 **export** fn `shieldTriggerIgnored`
- L831 **export** fn `shieldTriggerLocked`
- L839 fn `ownerMatches`
- L843 fn `appliesToCreature`
- L853 fn `mergeKeywords`
- L873 **export** fn `keywords`
- L877 fn `keywordsImpl`
- L905 **export** fn `withoutAttackLocks`
- L911 **export** fn `ignoresAttackLocks`
- L915 **export** fn `power`
- L921 fn `staticPower`
- L931 fn `powerImpl`
- L963 **export** fn `foeCutCandidates`
- L967 **export** fn `breakerCount`
- L988 fn `justDiving`
- L995 **export** fn `isUntargetable`
- L1011 **export** fn `cannotBeAttacked`
- L1017 **export** fn `oncePerTurnCostMods`
- L1038 **export** fn `effectiveCost`
- L1046 fn `effectiveCostImpl`
- L1147 fn `civFloor`
- L1152 **export** fn `evolveCount`
- L1157 fn `bestEvolveTotal`
- L1164 **export** fn `tapDiscount`
- L1170 **export** fn `usesHyperEnergy`
- L1182 **export** fn `sasageruCandidates`
- L1194 **export** fn `minimalSacrifice`
- L1209 **export** fn `playLimitReached`
- L1224 **export** fn `isAura`
- L1229 **export** fn `gearEvolutionBases`
- L1233 **export** fn `isCrossGear`
- L1238 **export** fn `isGrCard`
- L1243 **export** fn `canCross`
- L1253 **export** fn `openDeckTop`
- L1258 **export** fn `cannotLeaveNow`
- L1269 **export** fn `cuteness`
- L1275 **export** fn `cannotLose`
- L1285 **export** fn `handProtected`
- L1290 **export** fn `forcedAttackers`
- L1296 **export** const `sharesGraveSpellCiv`
- L1304 **export** fn `entryBlocked`
- L1324 **export** fn `useBlocked`
- L1344 **export** fn `freeCross`
- L1349 **export** fn `crossCost`
- L1362 **export** fn `crossPayment`
- L1372 **export** fn `playRestriction`
- L1422 **export** fn `isSummoningSick`
- L1431 **export** fn `canAttackWith`
- L1435 fn `canAttackWithImpl`
- L1458 **export** fn `attackTargets`
- L1467 fn `attackTargetsImpl`
- L1530 **export** fn `blockersFor`
- L1564 fn `wantsPermanent`
- L1568 **export** fn `targetCandidates`
- L1600 **export** fn `faceUpShieldCards`
- L1604 **export** fn `countQuantity`
- L1646 **export** fn `evalCondition`
- L1922 fn `simpleSpec`
- L1927 **export** fn `multiEvolveSpec`
- L1932 **export** fn `evolveSourceCandidates`
- L1950 fn `slotsMatch`
- L1956 **export** fn `validEvolveSources`
- L1968 **export** fn `defaultEvolveSources`
- L1996 **export** fn `evolutionBases`
- L2018 fn `matchesEvolvesFrom`
- L2027 **export** fn `canBeEvolutionSource`
- L2041 **export** fn `choosePayment`
- L2049 **export** fn `untappedPaySources`
- L2057 **export** fn `manaNumber`
- L2063 **export** fn `payMana`
- L2119 fn `assignCivs`
- L2137 **export** fn `altCost`
- L2148 fn `altCostBase`
- L2175 **export** fn `altPayment`
- L2182 fn `spellUnpayable`
- L2186 **export** fn `altPlaysOf`
- L2203 **export** fn `altUsable`
- L2219 **export** fn `canPlayAlt`
- L2227 **export** fn `fushigiCandidates`
- L2231 **export** fn `canPlay`
- L2235 fn `canPlayImpl`
- L2256 **export** fn `untappedManaCount`
- L2261 **export** fn `resolvingSpells`
- L2268 **export** fn `handCards`
- L2275 **export** fn `zoneList`
- L2279 **export** fn `isIdle`
- L2283 **export** fn `instancesIn`
- L2288 **export** fn `swapOf`
- L2297 **export** fn `attackSwapCandidates`
- L2329 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1648 · and:1650 · or:1652 · compare:1654 · enteredRaceThisTurn:1661 · attackedThisTurn:1663 · linkedWith:1665 · extraTurnNow:1671 · selfIsEvolution:1673 · summonedThisTurn:1679 · otherBrokeThisTurn:1681 · castThisTurn:1683 · turnTally:1685 · chosenDistinctNames:1703 · didNot:1707 · leftBattleThisTurn:1709 · shieldLeftThisTurn:1711 · shieldBuriedThisTurn:1713 · gravePutThisTurn:1715 · enteredFreeThisTurn:1717 · nthAttackThisTurn:1719 · enteredNamedThisTurn:1721 · firstAttackThisTurn:1723 · crossed:1725 · entry:1729 · castByName:1738 · godLinked:1740 · shieldForce:1742 · selfPower:1746 · paidWithRace:1751 · hadUnderCost:1753 · godLinkCount:1755 · selfMatches:1757 · attackingPlayer:1759 · shieldAddedThisTurn:1761 · discardedThisTurn:1763 · destroyedThisTurn:1765 · attackingCreature:1768 · abareAttack:1770 · firstOwnDestroyed:1774 · selfAttacking:1776 · civsInBattle:1778 · hostAlsoGear:1790 · otherEquipped:1794 · firstOfName:1796 · gearAttached:1798 · ownPowerLargest:1802 · underHas:1806 · chosenLostBattle:1808 · leftTapped:1810 · manaMoreThanFoe:1812 · soulKinds:1814 · chosenTotalCost:1816 · otherAwokeThisTurn:1818 · goingSecond:1820 · enteredLastOwnTurn:1822 · leftByFoeEffect:1824 · ownFirstTurn:1826 · sameNameCount:1828 · battleWinsThisTurn:1832 · brokeThisAttack:1834 · brokeShieldThisTurn:1836 · selfTapped:1838 · wonBattleThisTurn:1841 · selfEnteredThisTurn:1843 · attackedWithPower:1845 · subjectEnteredFree:1849 · enteredThisTurn:1854 · hasAura:1858 · olCrossed:1862 · underCount:1866 · opponentTurn:1868 · inExtraTurn:1870 · selfUnattackedThisTurn:1872 · firstAttackOnMe:1874 · shieldsBrokenThisTurn:1876 · playedFreeThisTurn:1878 · enteredByRevolution:1882 · usedThisTurn:1884 · chosenMatches:1886 · selfEnteredByAlt:1891 · selfHyper:1894 · selfHasWeapon:1896 · selfFirstTap:1898 · selfAttackCount:1899 · selfSealed:1904 · manaPutThisTurn:1906 · selfUntappedAtStart:1908 · firstTapThisTurn:1910

