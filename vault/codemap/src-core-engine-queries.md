---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2341行）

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
- L442 fn `hasRace`
- L446 **export** fn `matchFilter`
- L456 **export** fn `matchTwinSpellSide`
- L465 fn `matchFilterImpl`
- L663 **export** fn `canTapAbility`
- L673 **export** fn `tapAbilitySources`
- L681 **export** fn `gearsOn`
- L686 **export** fn `matchFace`
- L712 **export** interface `ActiveStatic`
- L719 **export** fn `activeStatics`
- L723 fn `activeStaticsImpl`
- L746 **export** fn `abilitiesIgnored`
- L756 fn `faceUpShieldsIgnored`
- L760 fn `turnIgnored`
- L774 fn `permanentIgnores`
- L785 **export** fn `spellEffectsIgnored`
- L792 fn `namedIgnored`
- L801 **export** fn `cardLabel`
- L818 **export** fn `shieldTriggerIgnored`
- L835 **export** fn `shieldTriggerLocked`
- L843 fn `ownerMatches`
- L847 fn `appliesToCreature`
- L857 fn `mergeKeywords`
- L877 **export** fn `keywords`
- L881 fn `keywordsImpl`
- L909 **export** fn `withoutAttackLocks`
- L915 **export** fn `ignoresAttackLocks`
- L919 **export** fn `power`
- L925 fn `staticPower`
- L935 fn `powerImpl`
- L967 **export** fn `foeCutCandidates`
- L971 **export** fn `breakerCount`
- L992 fn `justDiving`
- L999 **export** fn `isUntargetable`
- L1015 **export** fn `cannotBeAttacked`
- L1021 **export** fn `oncePerTurnCostMods`
- L1042 **export** fn `effectiveCost`
- L1050 fn `effectiveCostImpl`
- L1151 fn `civFloor`
- L1156 **export** fn `evolveCount`
- L1161 fn `bestEvolveTotal`
- L1168 **export** fn `tapDiscount`
- L1174 **export** fn `usesHyperEnergy`
- L1186 **export** fn `sasageruCandidates`
- L1198 **export** fn `minimalSacrifice`
- L1213 **export** fn `playLimitReached`
- L1228 **export** fn `isAura`
- L1233 **export** fn `gearEvolutionBases`
- L1237 **export** fn `isCrossGear`
- L1242 **export** fn `isGrCard`
- L1247 **export** fn `canCross`
- L1257 **export** fn `openDeckTop`
- L1262 **export** fn `cannotLeaveNow`
- L1273 **export** fn `cuteness`
- L1279 **export** fn `cannotLose`
- L1289 **export** fn `handProtected`
- L1294 **export** fn `forcedAttackers`
- L1300 **export** const `sharesGraveSpellCiv`
- L1308 **export** fn `entryBlocked`
- L1328 **export** fn `useBlocked`
- L1348 **export** fn `freeCross`
- L1353 **export** fn `crossCost`
- L1366 **export** fn `crossPayment`
- L1376 **export** fn `playRestriction`
- L1426 **export** fn `isSummoningSick`
- L1435 **export** fn `canAttackWith`
- L1439 fn `canAttackWithImpl`
- L1462 **export** fn `attackTargets`
- L1471 fn `attackTargetsImpl`
- L1534 **export** fn `blockersFor`
- L1568 fn `wantsPermanent`
- L1572 **export** fn `targetCandidates`
- L1604 **export** fn `faceUpShieldCards`
- L1608 **export** fn `countQuantity`
- L1650 **export** fn `evalCondition`
- L1930 fn `simpleSpec`
- L1935 **export** fn `multiEvolveSpec`
- L1940 **export** fn `evolveSourceCandidates`
- L1958 fn `slotsMatch`
- L1964 **export** fn `validEvolveSources`
- L1976 **export** fn `defaultEvolveSources`
- L2004 **export** fn `evolutionBases`
- L2026 fn `matchesEvolvesFrom`
- L2035 **export** fn `canBeEvolutionSource`
- L2049 **export** fn `choosePayment`
- L2057 **export** fn `untappedPaySources`
- L2065 **export** fn `manaNumber`
- L2071 **export** fn `payMana`
- L2127 fn `assignCivs`
- L2145 **export** fn `altCost`
- L2156 fn `altCostBase`
- L2183 **export** fn `altPayment`
- L2190 fn `spellUnpayable`
- L2194 **export** fn `altPlaysOf`
- L2211 **export** fn `altUsable`
- L2227 **export** fn `canPlayAlt`
- L2235 **export** fn `fushigiCandidates`
- L2239 **export** fn `canPlay`
- L2243 fn `canPlayImpl`
- L2264 **export** fn `untappedManaCount`
- L2269 **export** fn `resolvingSpells`
- L2276 **export** fn `handCards`
- L2283 **export** fn `zoneList`
- L2287 **export** fn `isIdle`
- L2291 **export** fn `instancesIn`
- L2296 **export** fn `swapOf`
- L2305 **export** fn `attackSwapCandidates`
- L2337 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1652 · and:1654 · or:1656 · compare:1658 · enteredRaceThisTurn:1665 · attackedThisTurn:1667 · linkedWith:1669 · extraTurnNow:1675 · selfIsEvolution:1677 · summonedThisTurn:1683 · otherBrokeThisTurn:1685 · castThisTurn:1687 · turnTally:1689 · chosenDistinctNames:1707 · didNot:1711 · leftBattleThisTurn:1713 · shieldLeftThisTurn:1715 · shieldBuriedThisTurn:1717 · gravePutThisTurn:1719 · enteredFreeThisTurn:1721 · nthAttackThisTurn:1723 · enteredNamedThisTurn:1725 · firstAttackThisTurn:1727 · crossed:1729 · entry:1733 · castByName:1742 · godLinked:1744 · shieldForce:1746 · selfPower:1750 · paidWithRace:1755 · hadUnderCost:1757 · godLinkCount:1759 · selfMatches:1761 · attackingPlayer:1763 · shieldAddedThisTurn:1765 · discardedThisTurn:1767 · destroyedThisTurn:1769 · attackingCreature:1772 · abareAttack:1774 · firstOwnDestroyed:1778 · selfAttacking:1780 · moreCivsThanFoe:1782 · civsInBattle:1786 · hostAlsoGear:1798 · otherEquipped:1802 · firstOfName:1804 · gearAttached:1806 · ownPowerLargest:1810 · underHas:1814 · chosenLostBattle:1816 · leftTapped:1818 · manaMoreThanFoe:1820 · soulKinds:1822 · chosenTotalCost:1824 · otherAwokeThisTurn:1826 · goingSecond:1828 · enteredLastOwnTurn:1830 · leftByFoeEffect:1832 · ownFirstTurn:1834 · sameNameCount:1836 · battleWinsThisTurn:1840 · brokeThisAttack:1842 · brokeShieldThisTurn:1844 · selfTapped:1846 · wonBattleThisTurn:1849 · selfEnteredThisTurn:1851 · attackedWithPower:1853 · subjectEnteredFree:1857 · enteredThisTurn:1862 · hasAura:1866 · olCrossed:1870 · underCount:1874 · opponentTurn:1876 · inExtraTurn:1878 · selfUnattackedThisTurn:1880 · firstAttackOnMe:1882 · shieldsBrokenThisTurn:1884 · playedFreeThisTurn:1886 · enteredByRevolution:1890 · usedThisTurn:1892 · chosenMatches:1894 · selfEnteredByAlt:1899 · selfHyper:1902 · selfHasWeapon:1904 · selfFirstTap:1906 · selfAttackCount:1907 · selfSealed:1912 · manaPutThisTurn:1914 · selfUntappedAtStart:1916 · firstTapThisTurn:1918

