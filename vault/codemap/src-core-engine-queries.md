---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/queries.ts（2353行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L123 fn `ownHas`
- L132 fn `turnGrants`
- L142 fn `baseDef`
- L169 fn `creatureIfMet`
- L181 fn `asTamaseed`
- L189 fn `withGodLinks`
- L210 **export** fn `godLinkKinds`
- L217 **export** fn `psychicBackDef`
- L228 fn `asSoul`
- L236 fn `withSouls`
- L256 fn `withSurvivors`
- L272 **export** fn `forbiddenDef`
- L296 **export** fn `isIgnored`
- L306 **export** fn `battleCards`
- L312 **export** fn `battleAndFields`
- L317 **export** fn `castleShields`
- L324 **export** fn `isFortified`
- L328 **export** fn `isCastleDef`
- L333 **export** fn `canSummonFromZone`
- L343 **export** fn `canChargeCard`
- L351 **export** fn `graveManaLocked`
- L357 **export** fn `zoneSummonSource`
- L377 fn `shieldCopyDef`
- L385 fn `hyperDef`
- L402 **export** fn `hyperizeCandidates`
- L420 **export** fn `manaHasAllCivs`
- L433 fn `payCivs`
- L444 fn `hasRace`
- L448 **export** fn `matchFilter`
- L458 **export** fn `matchTwinSpellSide`
- L467 fn `matchFilterImpl`
- L671 **export** fn `canTapAbility`
- L681 **export** fn `tapAbilitySources`
- L689 **export** fn `gearsOn`
- L694 **export** fn `matchFace`
- L720 **export** interface `ActiveStatic`
- L727 **export** fn `activeStatics`
- L731 fn `activeStaticsImpl`
- L754 **export** fn `abilitiesIgnored`
- L764 fn `faceUpShieldsIgnored`
- L768 fn `turnIgnored`
- L782 fn `permanentIgnores`
- L793 **export** fn `spellEffectsIgnored`
- L800 fn `namedIgnored`
- L809 **export** fn `cardLabel`
- L826 **export** fn `shieldTriggerIgnored`
- L843 **export** fn `shieldTriggerLocked`
- L851 fn `ownerMatches`
- L855 fn `appliesToCreature`
- L865 fn `mergeKeywords`
- L885 **export** fn `keywords`
- L889 fn `keywordsImpl`
- L917 **export** fn `withoutAttackLocks`
- L923 **export** fn `ignoresAttackLocks`
- L927 **export** fn `power`
- L933 fn `staticPower`
- L943 fn `powerImpl`
- L975 **export** fn `foeCutCandidates`
- L979 **export** fn `breakerCount`
- L1000 fn `justDiving`
- L1007 **export** fn `isUntargetable`
- L1023 **export** fn `cannotBeAttacked`
- L1029 **export** fn `oncePerTurnCostMods`
- L1050 **export** fn `effectiveCost`
- L1058 fn `effectiveCostImpl`
- L1159 fn `civFloor`
- L1164 **export** fn `evolveCount`
- L1169 fn `bestEvolveTotal`
- L1176 **export** fn `tapDiscount`
- L1182 **export** fn `usesHyperEnergy`
- L1194 **export** fn `sasageruCandidates`
- L1206 **export** fn `minimalSacrifice`
- L1221 **export** fn `playLimitReached`
- L1236 **export** fn `isAura`
- L1241 **export** fn `gearEvolutionBases`
- L1245 **export** fn `isCrossGear`
- L1250 **export** fn `isGrCard`
- L1255 **export** fn `canCross`
- L1265 **export** fn `openDeckTop`
- L1270 **export** fn `cannotLeaveNow`
- L1281 **export** fn `cuteness`
- L1287 **export** fn `cannotLose`
- L1297 **export** fn `handProtected`
- L1302 **export** fn `forcedAttackers`
- L1308 **export** const `sharesGraveSpellCiv`
- L1316 **export** fn `entryBlocked`
- L1336 **export** fn `useBlocked`
- L1356 **export** fn `freeCross`
- L1361 **export** fn `crossCost`
- L1374 **export** fn `crossPayment`
- L1384 **export** fn `playRestriction`
- L1434 **export** fn `isSummoningSick`
- L1443 **export** fn `canAttackWith`
- L1447 fn `canAttackWithImpl`
- L1470 **export** fn `attackTargets`
- L1479 fn `attackTargetsImpl`
- L1542 **export** fn `blockersFor`
- L1576 fn `wantsPermanent`
- L1580 **export** fn `targetCandidates`
- L1612 **export** fn `faceUpShieldCards`
- L1616 **export** fn `countQuantity`
- L1658 **export** fn `evalCondition`
- L1942 fn `simpleSpec`
- L1947 **export** fn `multiEvolveSpec`
- L1952 **export** fn `evolveSourceCandidates`
- L1970 fn `slotsMatch`
- L1976 **export** fn `validEvolveSources`
- L1988 **export** fn `defaultEvolveSources`
- L2016 **export** fn `evolutionBases`
- L2038 fn `matchesEvolvesFrom`
- L2047 **export** fn `canBeEvolutionSource`
- L2061 **export** fn `choosePayment`
- L2069 **export** fn `untappedPaySources`
- L2077 **export** fn `manaNumber`
- L2083 **export** fn `payMana`
- L2139 fn `assignCivs`
- L2157 **export** fn `altCost`
- L2168 fn `altCostBase`
- L2195 **export** fn `altPayment`
- L2202 fn `spellUnpayable`
- L2206 **export** fn `altPlaysOf`
- L2223 **export** fn `altUsable`
- L2239 **export** fn `canPlayAlt`
- L2247 **export** fn `fushigiCandidates`
- L2251 **export** fn `canPlay`
- L2255 fn `canPlayImpl`
- L2276 **export** fn `untappedManaCount`
- L2281 **export** fn `resolvingSpells`
- L2288 **export** fn `handCards`
- L2295 **export** fn `zoneList`
- L2299 **export** fn `isIdle`
- L2303 **export** fn `instancesIn`
- L2308 **export** fn `swapOf`
- L2317 **export** fn `attackSwapCandidates`
- L2349 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1660 · and:1662 · or:1664 · compare:1666 · enteredRaceThisTurn:1673 · attackedThisTurn:1675 · linkedWith:1677 · extraTurnNow:1683 · selfIsEvolution:1685 · summonedThisTurn:1691 · otherBrokeThisTurn:1693 · castThisTurn:1695 · turnTally:1697 · chosenDistinctNames:1715 · didNot:1719 · leftBattleThisTurn:1721 · shieldLeftThisTurn:1723 · shieldBuriedThisTurn:1725 · gravePutThisTurn:1727 · enteredFreeThisTurn:1729 · nthAttackThisTurn:1731 · enteredNamedThisTurn:1733 · firstAttackThisTurn:1735 · crossed:1737 · entry:1741 · castByName:1750 · godLinked:1752 · shieldForce:1754 · selfPower:1758 · paidWithRace:1763 · hadUnderCost:1765 · godLinkCount:1767 · selfMatches:1769 · attackingPlayer:1771 · shieldAddedThisTurn:1773 · discardedThisTurn:1775 · destroyedThisTurn:1777 · attackingCreature:1780 · abareAttack:1782 · firstOwnDestroyed:1786 · selfAttacking:1788 · moreCivsThanFoe:1790 · civsInBattle:1794 · hostAlsoGear:1810 · otherEquipped:1814 · firstOfName:1816 · gearAttached:1818 · ownPowerLargest:1822 · underHas:1826 · chosenLostBattle:1828 · leftTapped:1830 · manaMoreThanFoe:1832 · soulKinds:1834 · chosenTotalCost:1836 · otherAwokeThisTurn:1838 · goingSecond:1840 · enteredLastOwnTurn:1842 · leftByFoeEffect:1844 · ownFirstTurn:1846 · sameNameCount:1848 · battleWinsThisTurn:1852 · brokeThisAttack:1854 · brokeShieldThisTurn:1856 · selfTapped:1858 · wonBattleThisTurn:1861 · selfEnteredThisTurn:1863 · attackedWithPower:1865 · subjectEnteredFree:1869 · enteredThisTurn:1874 · hasAura:1878 · olCrossed:1882 · underCount:1886 · opponentTurn:1888 · inExtraTurn:1890 · selfUnattackedThisTurn:1892 · firstAttackOnMe:1894 · shieldsBrokenThisTurn:1896 · playedFreeThisTurn:1898 · enteredByRevolution:1902 · usedThisTurn:1904 · chosenMatches:1906 · selfEnteredByAlt:1911 · selfHyper:1914 · selfHasWeapon:1916 · selfFirstTap:1918 · selfAttackCount:1919 · selfSealed:1924 · manaPutThisTurn:1926 · selfUntappedAtStart:1928 · firstTapThisTurn:1930

